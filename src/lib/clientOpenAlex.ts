import type { GroundedPaperInput } from '@/lib/expansionCore';

interface OpenAlexWork {
  id?: string;
  title?: string;
  publication_year?: number;
  ids?: {
    arxiv?: string;
    doi?: string;
    openalex?: string;
  };
  abstract_inverted_index?: Record<string, number[]>;
}

interface OpenAlexResponse {
  results?: OpenAlexWork[];
}

interface CrossRefWork {
  DOI?: string;
  title?: string[];
  abstract?: string;
  published?: {
    'date-parts'?: number[][];
  };
}

interface CrossRefResponse {
  message?: {
    items?: CrossRefWork[];
  };
}

const CLIENT_PAPER_TIMEOUT_MS = 6000;

function reconstructAbstract(
  invertedIndex?: Record<string, number[]>
): string {
  if (!invertedIndex) return '';
  const tokens: [number, string][] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const pos of positions) {
      tokens.push([pos, word]);
    }
  }
  tokens.sort((a, b) => a[0] - b[0]);
  const text = tokens.map(([, word]) => word).join(' ').trim();
  return text.length > 360 ? `${text.slice(0, 357)}...` : text;
}

function extractOpenAlexPaperId(work: OpenAlexWork): string {
  const arxivUrl = work.ids?.arxiv;
  if (arxivUrl) {
    const match = arxivUrl.match(/arxiv\.org\/abs\/([^?#\s]+?)(?:v\d+)?$/i);
    if (match?.[1]) return match[1];
  }

  const doiUrl = work.ids?.doi;
  if (doiUrl) {
    return `doi:${doiUrl.replace(/^https?:\/\/doi\.org\//i, '').trim()}`;
  }

  const oaUrl = work.ids?.openalex ?? work.id ?? '';
  const oaId = oaUrl.split('/').pop() ?? 'W0';
  return `oa:${oaId}`;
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
    const works = data.results ?? [];

    return works
      .map((work): GroundedPaperInput | null => {
        if (!work.title) return null;
        return {
          title: work.title.replace(/\s+/g, ' ').trim(),
          arxivId: extractOpenAlexPaperId(work),
          year: work.publication_year ?? new Date().getFullYear(),
          abstractSnippet: reconstructAbstract(work.abstract_inverted_index),
        };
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
    const items = data.message?.items ?? [];

    return items
      .map((item): GroundedPaperInput | null => {
        const rawTitle = item.title?.[0];
        if (!rawTitle || !item.DOI) return null;
        const year =
          item.published?.['date-parts']?.[0]?.[0] ?? new Date().getFullYear();
        const cleanAbstract = (item.abstract ?? '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        return {
          title: rawTitle.replace(/\s+/g, ' ').trim(),
          arxivId: `doi:${item.DOI.trim()}`,
          year,
          abstractSnippet:
            cleanAbstract.length > 360
              ? `${cleanAbstract.slice(0, 357)}...`
              : cleanAbstract,
        };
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
