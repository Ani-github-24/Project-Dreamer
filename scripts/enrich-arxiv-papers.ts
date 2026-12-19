import fs from 'node:fs';
import path from 'node:path';
import { SEED_ONTOLOGY, getNodeById } from '../src/data/seedOntology';
import { PaperReferenceSchema } from '../src/lib/schemas';

interface PaperRef {
  title: string;
  arxivId: string;
  year: number;
}

interface DataCiteWork {
  id?: unknown;
  attributes?: {
    doi?: unknown;
    titles?: Array<{ title?: unknown }>;
    publicationYear?: unknown;
  };
}

interface DataCiteResponse {
  data?: DataCiteWork[];
}

interface CrossRefItem {
  DOI?: unknown;
  title?: unknown;
  type?: unknown;
  issued?: {
    'date-parts'?: Array<Array<unknown>>;
  };
}

interface CrossRefResponse {
  message?: {
    items?: CrossRefItem[];
  };
}

const OUTPUT_PATH = path.join(process.cwd(), 'src', 'data', 'verifiedLeafPapers.json');
const TARGET_PAPERS_PER_LEAF = 3;
const CONCURRENCY = 4;
const REQUEST_TIMEOUT_MS = 9000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanText(text: string): string {
  return text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseValidYear(rawYear: unknown): number | null {
  const num =
    typeof rawYear === 'number'
      ? Math.trunc(rawYear)
      : typeof rawYear === 'string'
        ? Number.parseInt(rawYear, 10)
        : NaN;
  if (!Number.isFinite(num) || num < 1990 || num > 2026) return null;
  return num;
}

function isUsefulPaperTitle(title: string): boolean {
  if (title.length < 12 || title.length > 260) return false;
  if (/^(table|figure|fig\.|algorithm|appendix|erratum|corrigendum|front matter|cover)\b/i.test(title)) {
    return false;
  }
  return true;
}

async function fetchDataCiteArxiv(query: string): Promise<PaperRef[]> {
  const params = new URLSearchParams({
    query,
    prefix: '10.48550',
    'page[size]': '10',
  });
  const url = `https://api.datacite.org/dois?${params.toString()}`;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Project-Dreamer-Enricher/1.0 (mailto:project-dreamer@users.noreply.github.com)',
          Accept: 'application/vnd.api+json, application/json',
        },
        signal: controller.signal,
      });

      if (res.status === 429 || res.status >= 500) {
        clearTimeout(timer);
        await sleep(600 * (attempt + 1));
        continue;
      }

      if (!res.ok) return [];
      const payload = (await res.json()) as DataCiteResponse;
      const items = Array.isArray(payload.data) ? payload.data : [];
      const out: PaperRef[] = [];

      for (const work of items) {
        const doiRaw =
          typeof work.attributes?.doi === 'string'
            ? work.attributes.doi
            : typeof work.id === 'string'
              ? work.id
              : '';
        const arxivMatch = doiRaw.trim().match(/^10\.48550\/arxiv\.(.+)$/i);
        if (!arxivMatch?.[1]) continue;
        const arxivId = arxivMatch[1].replace(/v\d+$/i, '').trim();

        const rawTitle = work.attributes?.titles?.[0]?.title;
        if (typeof rawTitle !== 'string') continue;
        const title = cleanText(rawTitle);
        if (!isUsefulPaperTitle(title)) continue;

        const year = parseValidYear(work.attributes?.publicationYear);
        if (year === null) continue;

        const parsed = PaperReferenceSchema.safeParse({ title, arxivId, year });
        if (parsed.success) out.push(parsed.data);
      }

      return out;
    } catch {
      if (attempt < 2) await sleep(400 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }

  return [];
}

async function fetchCrossRef(query: string): Promise<PaperRef[]> {
  const params = new URLSearchParams({
    query,
    rows: '10',
    filter: 'type:journal-article,type:proceedings-article',
    select: 'DOI,title,type,issued',
    mailto: 'project-dreamer@users.noreply.github.com',
  });
  const url = `https://api.crossref.org/works?${params.toString()}`;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Project-Dreamer-Enricher/1.0 (mailto:project-dreamer@users.noreply.github.com)',
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (res.status === 429 || res.status >= 500) {
        clearTimeout(timer);
        await sleep(600 * (attempt + 1));
        continue;
      }

      if (!res.ok) return [];
      const payload = (await res.json()) as CrossRefResponse;
      const items = Array.isArray(payload.message?.items) ? payload.message.items : [];
      const out: PaperRef[] = [];

      for (const item of items) {
        const doi = typeof item.DOI === 'string' ? item.DOI.trim() : '';
        if (!doi || doi.length < 5) continue;

        const titleArr = Array.isArray(item.title) ? item.title : [];
        const rawTitle = typeof titleArr[0] === 'string' ? titleArr[0] : '';
        const title = cleanText(rawTitle);
        if (!isUsefulPaperTitle(title)) continue;

        const year = parseValidYear(item.issued?.['date-parts']?.[0]?.[0]);
        if (year === null) continue;

        const arxivDoiMatch = doi.match(/^10\.48550\/arxiv\.(.+)$/i);
        const arxivId = arxivDoiMatch?.[1]
          ? arxivDoiMatch[1].replace(/v\d+$/i, '').trim()
          : `doi:${doi}`;

        const parsed = PaperReferenceSchema.safeParse({ title, arxivId, year });
        if (parsed.success) out.push(parsed.data);
      }

      return out;
    } catch {
      if (attempt < 2) await sleep(400 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }

  return [];
}

function mergeUniquePapers(existing: PaperRef[], incoming: PaperRef[], cap: number): PaperRef[] {
  const seenIds = new Set(existing.map((p) => p.arxivId.toLowerCase()));
  const seenTitles = new Set(existing.map((p) => p.title.toLowerCase()));
  const merged = [...existing];

  for (const p of incoming) {
    const idKey = p.arxivId.toLowerCase();
    const titleKey = p.title.toLowerCase();
    if (seenIds.has(idKey) || seenTitles.has(titleKey)) continue;
    seenIds.add(idKey);
    seenTitles.add(titleKey);
    merged.push(p);
    if (merged.length >= cap) break;
  }

  return merged;
}

const STOP_WORDS = new Set([
  'for',
  'and',
  'the',
  'with',
  'into',
  'from',
  'based',
  'using',
  'via',
  'system',
  'systems',
  'engine',
  'engines',
  'framework',
  'design',
  'analysis',
  'hybrid',
  'real',
  'time',
  'scalable',
  'hardware',
  'software',
]);

function simplifyTerms(text: string, maxWords = 4): string {
  return text
    .replace(/[^a-zA-Z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w.toLowerCase()))
    .slice(0, maxWords)
    .join(' ');
}

async function enrichSingleLeaf(
  leaf: (typeof SEED_ONTOLOGY)[number],
  initialExisting: PaperRef[]
): Promise<PaperRef[]> {
  let papers = [...initialExisting];
  const parent = leaf.parentId ? getNodeById(leaf.parentId) : undefined;
  const labelClean = simplifyTerms(leaf.label, 4);
  const labelShort = simplifyTerms(leaf.label, 2);
  const titleClean = simplifyTerms(leaf.capstoneBlueprint?.title ?? '', 4);
  const parentClean = simplifyTerms(parent?.label ?? '', 3);

  const queryLadder = [
    `${labelClean} ${parentClean}`.trim(),
    labelClean,
    titleClean,
    `${labelShort} ${parentClean}`.trim(),
    labelShort,
    parentClean,
  ].filter((q, idx, arr) => q.length > 2 && arr.indexOf(q) === idx);

  // Pass 1: DataCite arXiv DOI registry (10.48550/arXiv.*) -> real arXiv IDs
  for (const q of queryLadder) {
    if (papers.length >= TARGET_PAPERS_PER_LEAF) break;
    const hits = await fetchDataCiteArxiv(q);
    papers = mergeUniquePapers(papers, hits, TARGET_PAPERS_PER_LEAF);
    await sleep(60);
  }

  // Pass 2: CrossRef journal/conference proceedings (canonical DOI fallback)
  if (papers.length < TARGET_PAPERS_PER_LEAF) {
    for (const q of queryLadder) {
      if (papers.length >= TARGET_PAPERS_PER_LEAF) break;
      const hits = await fetchCrossRef(q);
      papers = mergeUniquePapers(papers, hits, TARGET_PAPERS_PER_LEAF);
      await sleep(60);
    }
  }

  return papers.slice(0, TARGET_PAPERS_PER_LEAF);
}

async function main() {
  const dcRes = await fetch('https://api.datacite.org/dois?query=systems&prefix=10.48550&page[size]=1');
  if (!dcRes.ok) {
    throw new Error(`DataCite preflight returned HTTP ${dcRes.status}`);
  }

  let existingMap: Record<string, PaperRef[]> = {};
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      existingMap = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8')) as Record<
        string,
        PaperRef[]
      >;
    } catch {
      existingMap = {};
    }
  }

  const leaves = SEED_ONTOLOGY.filter((n) => !n.hasChildren);
  const todo = leaves.filter((leaf) => {
    const curated = leaf.papers ?? [];
    const saved = existingMap[leaf.id] ?? [];
    return Math.max(curated.length, saved.length) < TARGET_PAPERS_PER_LEAF;
  });

  console.log(
    `Total leaves: ${leaves.length}. Need enrichment (<${TARGET_PAPERS_PER_LEAF} papers): ${todo.length}.`
  );

  let completed = 0;
  for (let i = 0; i < todo.length; i += CONCURRENCY) {
    const batch = todo.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (leaf) => {
        const seed = mergeUniquePapers(
          leaf.papers ?? [],
          existingMap[leaf.id] ?? [],
          TARGET_PAPERS_PER_LEAF
        );
        const enriched = await enrichSingleLeaf(leaf, seed);
        return { id: leaf.id, papers: enriched };
      })
    );

    for (const r of results) {
      if (r.papers.length > 0) {
        existingMap[r.id] = r.papers;
      }
    }

    completed += batch.length;
    if (completed % 20 === 0 || completed === todo.length) {
      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(existingMap, null, 2) + '\n');
      const totalWithPapers = leaves.filter(
        (l) => (existingMap[l.id]?.length ?? l.papers?.length ?? 0) > 0
      ).length;
      const full3Count = leaves.filter(
        (l) => (existingMap[l.id]?.length ?? l.papers?.length ?? 0) >= TARGET_PAPERS_PER_LEAF
      ).length;
      console.log(
        `Progress: ${completed}/${todo.length} processed | ${totalWithPapers}/${leaves.length} have papers | ${full3Count}/${leaves.length} have >=${TARGET_PAPERS_PER_LEAF} papers`
      );
    }
  }

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(existingMap, null, 2) + '\n');
  console.log(`Saved verified papers to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
