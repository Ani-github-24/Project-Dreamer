# Project Dreamer — Recursive CS Domain & Research Explorer

Interactive, infinite-drilldown radial orbital explorer covering **57 Computer Science & Frontier Research Domains**, **7 Colored Thematic Cloud Clusters**, **663 curated taxonomy nodes**, **573 capstone blueprint tracks**, **Client-Side Semantic Cross-Domain Search**, **Frontier Novelty & Velocity Scoring**, and **Light / Dark Mode**.

## Features

- **Clustered Multi-Ring Radial Map:** Root `Computer Science` organizes 57 domains into 7 colored nebula clusters (`AI & Safety`, `Silicon & HW`, `Systems & PL`, `Security & ZK`, `Robotics & CPS`, `Networks & Theory`, `Bio, 3D & HCI`) with drag-to-pan, scroll-to-zoom, auto-fit camera, and cluster zoom controls.
- **2-Year Capstone Blueprints & 4-Semester Charter Planner:** Every terminal node includes difficulty, hardware/lab requirements, tech stack, quantitative evaluation metrics, grounded literature references, 3-slot Shortlist comparison + fit scoring, and Markdown proposal/charter exports.
- **Frontier Novelty & Velocity Scoring:** Deterministic `0–100` publication velocity index and 4-bucket year sparkline derived from indexed academic preprints.
- **Dual-Mode Infinite Expansion:** Runs both as a **100% static GitHub Pages app** (OpenAlex + CrossRef + optional BYOK Gemini/OpenAI + IndexedDB) and as a **local full-stack Next.js + SQLite/Prisma app** (`/api/expand`, `/api/nodes`).

## Local Development

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Verify ontology integrity, API idempotency, semantic search, and builds:

```bash
npm run verify
npx tsc --noEmit
npm run lint
npm run build
npm run build:pages
```

## Citations, Metadata & Copyright Attribution

- **OpenAlex Bibliographic Metadata:** Seeded paper citations and client-side discovery utilize bibliographic metadata (titles, publication years, canonical arXiv/DOI identifiers) retrieved from [OpenAlex](https://openalex.org/) under the **CC0 1.0 Public Domain Dedication**.
- **arXiv & CrossRef Discovery:** Server-side and fallback retrieval respectfully queries the public [arXiv API](https://info.arxiv.org/help/api/index.html) (`export.arxiv.org`) and [CrossRef REST API](https://www.crossref.org/).
- **No Full-Text Redistribution:** Project Dreamer stores only factual bibliographic citations (title, year, identifier) and links directly to canonical upstream records (`https://arxiv.org/abs/...`, `https://doi.org/...`). No copyrighted PDFs, figures, or proprietary full-text works are mirrored or redistributed; all copyrights remain with the original authors and publishers.
