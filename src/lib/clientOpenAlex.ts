import type { GroundedPaperInput } from '@/lib/expansionCore';
import { PaperReferenceSchema } from '@/lib/schemas';

interface OpenAlexWork {
  id?: unknown;
  title?: unknown;
  publication_year?: unknown;
  ids?: {
    arxiv?: unknown;
    doi?: unknown;
    openalex?: unknown;
  };
  abstract_inverted_index?: unknown;
}

interface OpenAlexResponse {
  results?: OpenAlexWork[];
}

interface CrossRefWork {
  DOI?: unknown;
  title?: unknown;
  abstract?: unknown;
  published?: {
    'date-parts'?: unknown;
  };
}

interface CrossRefResponse {
  message?: {
    items?: CrossRefWork[];
  };
}

const CLIENT_PAPER_TIMEOUT_MS = 6000;

function stripHtmlAndWhitespace(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function clampPaperYear(rawYear: unknown): number {
  const fallback = new Date().getFullYear();
  const parsed =
    typeof rawYear === 'number'
      ? Math.trunc(rawYear)
      : typeof rawYear === 'string'
        ? Number.parseInt(rawYear, 10)
        : NaN;

  if (!Number.isFinite(parsed) || parsed < 1990 || parsed > 2100) {
    return Math.min(2100, Math.max(1990, fallback));
  }
  return parsed;
}

function reconstructAbstract(rawIndex: unknown): string {
  if (!rawIndex || typeof rawIndex !== 'object' || Array.isArray(rawIndex)) {
    return '';
  }

  const tokens: [number, string][] = [];
  for (const [word, positions] of Object.entries(
    rawIndex as Record<string, unknown>
  )) {
    if (!word || !Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (typeof pos === 'number' && Number.isFinite(pos) && pos >= 0) {
        tokens.push([pos, word]);
      }
    }
  }

  if (tokens.length === 0) return '';
  tokens.sort((a, b) => a[0] - b[0]);
  const text = tokens.map(([, word]) => word).join(' ').replace(/\s+/g, ' ').trim();
  return text.length > 360 ? `${text.slice(0, 357)}...` : text;
}

function extractOpenAlexPaperId(work: OpenAlexWork): string | null {
  const arxivRaw = typeof work.ids?.arxiv === 'string' ? work.ids.arxiv.trim() : '';
  if (arxivRaw) {
    const absMatch = arxivRaw.match(/arxiv\.org\/abs\/([^?#\s]+?)(?:v\d+)?$/i);
    if (absMatch?.[1]) return absMatch[1];
    const bareMatch = arxivRaw.replace(/^arXiv:/i, '').trim();
    if (bareMatch.length >= 4) return bareMatch;
  }

  const doiRaw = typeof work.ids?.doi === 'string' ? work.ids.doi.trim() : '';
  if (doiRaw) {
    const cleanDoi = doiRaw.replace(/^https?:\/\/doi\.org\//i, '').trim();
    if (cleanDoi.length >= 3) return `doi:${cleanDoi}`;
  }

  const oaRaw =
    typeof work.ids?.openalex === 'string'
      ? work.ids.openalex
      : typeof work.id === 'string'
        ? work.id
        : '';
  const oaId = oaRaw.split('/').pop()?.trim() ?? '';
  if (oaId.length >= 2) return `oa:${oaId}`;

  return null;
}

function validatePaperCandidate(
  candidate: GroundedPaperInput
): GroundedPaperInput | null {
  const parsed = PaperReferenceSchema.safeParse({
    title: candidate.title,
    arxivId: candidate.arxivId,
    year: candidate.year,
  });
  if (!parsed.success) return null;
  return {
    title: parsed.data.title,
    arxivId: parsed.data.arxivId,
    year: parsed.data.year,
    abstractSnippet: candidate.abstractSnippet,
  };
}

async function queryOpenAlex(
  query: string,
  maxResults: number,
  arxivOnly: boolean
): Promise<GroundedPaperInput[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CLIENT_PAPER_TIMEOUT_MS);

  try {
    const params = new URLSearchParams({
      search: query,
      'per-page': String(maxResults),
      select: 'id,title,publication_year,ids,abstract_inverted_index',
    });
    if (arxivOnly) {
      params.set('filter', 'indexed_in:arxiv');
    }

    const res = await fetch(
      `https://api.openalex.org/works?${params.toString()}`,
      { signal: controller.signal }
    );
    if (!res.ok) {
      throw new Error(`OpenAlex HTTP ${res.status}`);
    }

    const data = (await res.json()) as OpenAlexResponse;
    const works = Array.isArray(data.results) ? data.results : [];

    return works
      .map((work): GroundedPaperInput | null => {
        if (typeof work.title !== 'string') return null;
        const title = stripHtmlAndWhitespace(work.title);
        const paperId = extractOpenAlexPaperId(work);
        if (!title || !paperId) return null;

        return validatePaperCandidate({
          title,
          arxivId: paperId,
          year: clampPaperYear(work.publication_year),
          abstractSnippet: reconstructAbstract(work.abstract_inverted_index),
        });
      })
      .filter((item): item is GroundedPaperInput => item !== null);
  } finally {
    clearTimeout(timeout);
  }
}

async function queryCrossRef(
  query: string,
  maxResults: number
): Promise<GroundedPaperInput[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CLIENT_PAPER_TIMEOUT_MS);

  try {
    const params = new URLSearchParams({
      query,
      rows: String(maxResults),
      select: 'DOI,title,published,abstract',
    });

    const res = await fetch(
      `https://api.crossref.org/works?${params.toString()}`,
      { signal: controller.signal }
    );
    if (!res.ok) {
      throw new Error(`CrossRef HTTP ${res.status}`);
    }

    const data = (await res.json()) as CrossRefResponse;
    const items = Array.isArray(data.message?.items) ? data.message!.items! : [];

    return items
      .map((item): GroundedPaperInput | null => {
        const rawTitle = Array.isArray(item.title) ? item.title[0] : undefined;
        if (typeof rawTitle !== 'string' || typeof item.DOI !== 'string') {
          return null;
        }
        const title = stripHtmlAndWhitespace(rawTitle);
        const doi = item.DOI.trim();
        if (!title || doi.length < 3) return null;

        const dateParts = Array.isArray(item.published?.['date-parts'])
          ? item.published!['date-parts']
          : undefined;
        const rawYear = Array.isArray(dateParts?.[0]) ? dateParts[0][0] : undefined;
        const cleanAbstract =
          typeof item.abstract === 'string'
            ? stripHtmlAndWhitespace(item.abstract)
            : '';

        return validatePaperCandidate({
          title,
          arxivId: `doi:${doi}`,
          year: clampPaperYear(rawYear),
          abstractSnippet:
            cleanAbstract.length > 360
              ? `${cleanAbstract.slice(0, 357)}...`
              : cleanAbstract,
        });
      })
      .filter((item): item is GroundedPaperInput => item !== null);
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Browser-safe CORS academic literature search:
 * 1. OpenAlex (arXiv-indexed filter first, then general OpenAlex)
 * 2. Automatic CrossRef fallback if OpenAlex rate-limits or returns empty
 */
export async function fetchBrowserAcademicPapers(
  nodeLabel: string,
  parentLabel?: string | null,
  maxResults = 5
): Promise<GroundedPaperInput[]> {
  const cleanLabel = nodeLabel.replace(/[&/\\:+()]/g, ' ').trim();
  const cleanParent =
    parentLabel && parentLabel.toLowerCase() !== 'computer science'
      ? parentLabel.replace(/[&/\\:+()]/g, ' ').trim()
      : '';
  const query = cleanParent ? `${cleanLabel} ${cleanParent}` : cleanLabel;

  try {
    const arxivFiltered = await queryOpenAlex(query, maxResults, true);
    if (arxivFiltered.length > 0) return arxivFiltered;

    const broadOpenAlex = await queryOpenAlex(cleanLabel, maxResults, false);
    if (broadOpenAlex.length > 0) return broadOpenAlex;
  } catch {
    // Fall through to CrossRef
  }

  try {
    return await queryCrossRef(cleanLabel, maxResults);
  } catch {
    return [];
  }
}
