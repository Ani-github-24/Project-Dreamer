import { XMLParser } from 'fast-xml-parser';
import { PaperReferenceSchema } from '@/lib/schemas';

export interface ArxivPaper {
  title: string;
  arxivId: string;
  year: number;
  abstractSnippet: string;
}

interface RawArxivEntry {
  id?: string;
  title?: string;
  published?: string;
  summary?: string;
}

interface RawArxivFeed {
  feed?: {
    entry?: RawArxivEntry | RawArxivEntry[];
  };
}

const ARXIV_TIMEOUT_MS = 6000;
const ARXIV_USER_AGENT = 'Project-Dreamer-Research-Explorer/1.0';
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504]);

const xmlParser = new XMLParser({
  ignoreAttributes: true,
  trimValues: true,
});

function cleanWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function extractArxivId(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const absMatch = trimmed.match(/arxiv\.org\/abs\/([^?#\s]+?)(?:v\d+)?$/i);
  if (absMatch?.[1]) return absMatch[1];

  const fallback = trimmed.split('/').pop() ?? trimmed;
  return fallback.replace(/v\d+$/i, '').trim();
}

function clampPaperYear(rawPublished: unknown): number {
  const fallback = Math.min(2100, Math.max(1990, new Date().getFullYear()));
  if (!rawPublished) return fallback;
  const parsed = Number.parseInt(String(rawPublished).slice(0, 4), 10);
  if (!Number.isFinite(parsed) || parsed < 1990 || parsed > 2100) {
    return fallback;
  }
  return parsed;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildArxivSearchQuery(
  nodeLabel: string,
  parentLabel?: string | null,
  broadFallback = false
): string {
  const cleanLabel = nodeLabel.replace(/[&/\\:+()]/g, ' ').trim();
  const cleanParent = parentLabel
    ? parentLabel.replace(/[&/\\:+()]/g, ' ').trim()
    : '';

  if (broadFallback) {
    const keywords = cleanLabel
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 3)
      .map((w) => `all:${w}`)
      .join(' OR ');
    return keywords || `all:${cleanLabel}`;
  }

  const terms = [cleanLabel];
  if (cleanParent && cleanParent.toLowerCase() !== 'computer science') {
    terms.push(cleanParent);
  }

  const searchExpr = terms
    .map((t) =>
      t
        .split(/\s+/)
        .filter((w) => w.length > 2)
        .slice(0, 4)
        .map((w) => `all:${w}`)
        .join(' AND ')
    )
    .filter(Boolean)
    .join(' AND ');

  return searchExpr || `all:${cleanLabel}`;
}

async function executeArxivQuery(
  query: string,
  maxResults: number
): Promise<ArxivPaper[]> {
  const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(
    query
  )}&start=0&max_results=${maxResults}&sortBy=relevance&sortOrder=descending`;

  let lastError: unknown = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), ARXIV_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': ARXIV_USER_AGENT,
          Accept: 'application/atom+xml, application/xml, text/xml',
        },
        signal: controller.signal,
        cache: 'no-store',
      });

      if (!response.ok) {
        if (RETRYABLE_STATUSES.has(response.status) && attempt === 0) {
          await sleep(450);
          continue;
        }
        throw new Error(`arXiv API responded with HTTP ${response.status}`);
      }

      const xmlText = await response.text();
      const parsed = xmlParser.parse(xmlText) as RawArxivFeed;
      const rawEntries = parsed.feed?.entry;

      if (!rawEntries) return [];
      const entries = Array.isArray(rawEntries) ? rawEntries : [rawEntries];

      return entries
        .map((entry): ArxivPaper | null => {
          if (!entry.id || !entry.title) return null;
          const arxivId = extractArxivId(String(entry.id));
          const title = cleanWhitespace(String(entry.title));
          const summary = entry.summary
            ? cleanWhitespace(String(entry.summary))
            : '';
          const year = clampPaperYear(entry.published);

          const validated = PaperReferenceSchema.safeParse({
            title,
            arxivId,
            year,
          });
          if (!validated.success) return null;

          return {
            title: validated.data.title,
            arxivId: validated.data.arxivId,
            year: validated.data.year,
            abstractSnippet:
              summary.length > 360 ? `${summary.slice(0, 357)}...` : summary,
          };
        })
        .filter((item): item is ArxivPaper => item !== null);
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await sleep(450);
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('arXiv retrieval failed');
}

/**
 * Queries the public arXiv Atom API with explicit 6000ms timeout, retry,
 * and graceful fallback so rate limits or network failures never crash /api/expand.
 */
export async function fetchArxivPapers(
  nodeLabel: string,
  parentLabel?: string | null,
  maxResults = 5
): Promise<ArxivPaper[]> {
  try {
    const strictQuery = buildArxivSearchQuery(nodeLabel, parentLabel, false);
    const papers = await executeArxivQuery(strictQuery, maxResults);
    if (papers.length > 0) {
      return papers;
    }

    // Broaden query if compound AND search yielded 0 results
    const broadQuery = buildArxivSearchQuery(nodeLabel, null, true);
    return await executeArxivQuery(broadQuery, maxResults);
  } catch (error) {
    console.warn('arXiv retrieval failed gracefully, returning []:', error);
    return [];
  }
}
