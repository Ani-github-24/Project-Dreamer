'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FlaskConical,
  Gauge,
  GraduationCap,
  Loader2,
  Lock,
  Sparkles,
  Target,
  TrendingUp,
  Waypoints,
  X,
} from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import { getComparisonMeta } from '@/data/seedOntology';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import { buildCapstoneProposalMarkdown } from '@/lib/proposalMarkdown';
import { formatPaperReference } from '@/lib/paperLinks';
import { computeNoveltyProfile, type NoveltyTier } from '@/lib/noveltyScore';

interface BlueprintDrawerProps {
  node: CSNode | null;
  ancestors: CSNode[];
  isBookmarked: boolean;
  isShortlistFull: boolean;
  isExpanding: boolean;
  isLockedCapstone?: boolean;
  onClose: () => void;
  onToggleBookmark: (nodeId: string) => void;
  onNavigateToNode: (nodeId: string) => void;
  onExpandNode: (nodeId: string) => void;
  onLockCapstone?: (nodeId: string) => void;
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Moderate: 'bg-sky-50 text-sky-700 border-sky-200',
  High: 'bg-amber-50 text-amber-800 border-amber-200',
  'Research-Grade': 'bg-violet-50 text-violet-800 border-violet-200',
};

const NOVELTY_TIER_STYLES: Record<NoveltyTier, string> = {
  'Emerging Frontier': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'Active Growth': 'bg-blue-50 text-blue-800 border-blue-200',
  'Mature / Crowded': 'bg-amber-50 text-amber-800 border-amber-200',
  'Unverified / Sparse Corpus': 'bg-slate-100 text-slate-700 border-slate-200',
};

export function BlueprintDrawer({
  node,
  ancestors,
  isBookmarked,
  isShortlistFull,
  isExpanding,
  isLockedCapstone = false,
  onClose,
  onToggleBookmark,
  onNavigateToNode,
  onExpandNode,
  onLockCapstone,
}: BlueprintDrawerProps) {
  const [copiedArxivId, setCopiedArxivId] = useState<string | null>(null);
  const [exportedFlag, setExportedFlag] = useState(false);
  const [copiedMdFlag, setCopiedMdFlag] = useState(false);

  const handleCopyArxiv = async (arxivId: string) => {
    try {
      const formatted = formatPaperReference(arxivId);
      await navigator.clipboard.writeText(formatted.copyText);
      setCopiedArxivId(arxivId);
      setTimeout(() => {
        setCopiedArxivId((prev) => (prev === arxivId ? null : prev));
      }, 1800);
    } catch {
      // Clipboard fallback ignored silently if permissions restrict
    }
  };

  const handleExportMarkdown = () => {
    if (!node) return;
    const markdown = buildCapstoneProposalMarkdown(node, ancestors);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${node.id}-capstone-proposal.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    setExportedFlag(true);
    setTimeout(() => setExportedFlag(false), 2000);
  };

  const handleCopyMarkdown = async () => {
    if (!node) return;
    try {
      const markdown = buildCapstoneProposalMarkdown(node, ancestors);
      await navigator.clipboard.writeText(markdown);
      setCopiedMdFlag(true);
      setTimeout(() => setCopiedMdFlag(false), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const blueprint = node?.capstoneBlueprint;
  const theme = node ? CATEGORY_THEMES[node.category] : null;
  const meta = node ? getComparisonMeta(node) : null;
  const novelty = node ? computeNoveltyProfile(node) : null;
  const bookmarkBlocked = !isBookmarked && isShortlistFull;

  return (
    <AnimatePresence>
      {node && blueprint && theme && (
        <motion.aside
          key={`drawer-${node.id}`}
          initial={{ x: '100%', opacity: 0.7 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.7 }}
          transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          aria-label="Research Capstone Blueprint Drawer"
          className="fixed top-0 right-0 z-40 flex h-full w-full max-w-[480px] flex-col border-l border-slate-200/90 bg-white/95 shadow-[-20px_0_60px_-20px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95 dark:shadow-[-20px_0_60px_-20px_rgba(0,0,0,0.75)]"
        >
          {/* 1. Header: Category Badge, AI Badge, Breadcrumb Path, Bookmark Toggle */}
          <div className="border-b border-slate-200/80 px-6 pt-5 pb-4 dark:border-slate-800">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${theme.badgeClass}`}
                >
                  <span
                    style={{
                      background: theme.dotBackground,
                      boxShadow: theme.dotGlow,
                    }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                  {theme.label}
                </span>

                {node.isAiGenerated && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200 bg-gradient-to-r from-cyan-50 to-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-teal-800">
                    <Sparkles className="h-2.5 w-2.5 text-teal-600" />
                    AI + arXiv Synthesized
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(node.id)}
                  disabled={bookmarkBlocked}
                  title={
                    bookmarkBlocked
                      ? 'Shortlist full (3/3). Remove an item in the bottom-left tray first.'
                      : isBookmarked
                        ? 'Remove from 3-slot Shortlist'
                        : 'Bookmark to Shortlist'
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    isBookmarked
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/75 dark:text-emerald-300'
                      : bookmarkBlocked
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                        : 'border-slate-200 bg-white text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white'
                  }`}
                >
                  {isBookmarked ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Bookmarked</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>
                        {bookmarkBlocked ? 'Full (3/3)' : 'Bookmark'}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Blueprint Drawer"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Breadcrumb Path */}
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              {ancestors.map((crumb, idx) => (
                <span key={crumb.id} className="inline-flex items-center gap-1">
                  {idx > 0 && <ChevronRight className="h-3 w-3 text-slate-300 dark:text-slate-600" />}
                  <button
                    type="button"
                    onClick={() => onNavigateToNode(crumb.id)}
                    className={`rounded px-1 py-0.5 transition ${
                      crumb.id === node.id
                        ? 'font-semibold text-slate-900 dark:text-slate-100'
                        : 'hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {crumb.label}
                  </button>
                </span>
              ))}
            </div>

            {/* Phase 3 Action Bar: Recursive Expansion + Markdown Proposal Export */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onExpandNode(node.id)}
                disabled={isExpanding}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-75 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
              >
                {isExpanding ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                    <span>Synthesizing &amp; Indexing arXiv...</span>
                  </>
                ) : (
                  <>
                    <Waypoints className="h-3.5 w-3.5 text-emerald-300" />
                    <span>
                      {node.hasChildren
                        ? 'Focus Expanded Sub-Domains'
                        : 'Explore Deeper Sub-Components / Bottlenecks'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                {exportedFlag ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Exported .md</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5 text-slate-500" />
                    <span>Export Capstone Proposal (Markdown)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleCopyMarkdown()}
                title="Copy Markdown proposal to clipboard"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                {copiedMdFlag ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    <span>Copy .md</span>
                  </>
                )}
              </button>

              {onLockCapstone && (
                <button
                  type="button"
                  onClick={() => onLockCapstone(node.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    isLockedCapstone
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                      : 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>
                    {isLockedCapstone ? 'Locked (View 4-Sem Plan)' : 'Lock In Topic'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Blueprint Body */}
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-6 py-5">
            {/* 2. 2-Year Capstone Thesis Title & Core Bottleneck */}
            <section>
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <FlaskConical className="h-3.5 w-3.5 text-emerald-600" />
                <span>2-Year Capstone Thesis</span>
              </div>
              <h2 className="text-lg font-bold leading-snug tracking-tight text-slate-950 dark:text-slate-50">
                {blueprint.title}
              </h2>

              <div className="mt-3 rounded-2xl border border-slate-200/90 bg-slate-50/85 p-3.5 dark:border-slate-700/80 dark:bg-slate-800/60">
                <p className="mb-1 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Core Bottleneck &amp; Failure Mode
                </p>
                <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                  {blueprint.problemStatement}
                </p>
              </div>

              {/* Frontier Novelty & Publication Velocity Sparkline */}
              {novelty && (
                <div className="mt-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-2xs dark:border-slate-700/80 dark:bg-slate-800/75">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Frontier Novelty &amp; Velocity</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${NOVELTY_TIER_STYLES[novelty.tier]}`}
                      >
                        {novelty.tier}
                      </span>
                      <span className="rounded-full bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white dark:bg-slate-100 dark:text-slate-950">
                        {novelty.score}/100
                      </span>
                    </div>
                  </div>

                  {/* Velocity Distribution Bar / Sparkline */}
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {novelty.yearBuckets.map((bucket) => {
                      const maxBucket = Math.max(
                        1,
                        ...novelty.yearBuckets.map((b) => b.count)
                      );
                      const heightPct =
                        bucket.count > 0
                          ? Math.max(22, Math.round((bucket.count / maxBucket) * 100))
                          : 8;
                      return (
                        <div
                          key={bucket.label}
                          className="flex flex-col items-center gap-1 rounded-xl bg-slate-50 px-2 py-1.5 dark:bg-slate-900/70"
                        >
                          <div className="flex h-7 w-full items-end justify-center">
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full rounded-sm transition-all ${
                                bucket.count > 0
                                  ? 'bg-gradient-to-t from-cyan-500 to-emerald-500'
                                  : 'bg-slate-200 dark:bg-slate-700'
                              }`}
                            />
                          </div>
                          <span className="font-mono text-[9px] font-semibold text-slate-500 dark:text-slate-400">
                            {bucket.label} ({bucket.count})
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <p className="mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {novelty.signalBasis === 'corpus-derived'
                        ? 'Corpus-Derived:'
                        : 'Structural Estimate:'}
                    </span>{' '}
                    {novelty.rationale}
                  </p>
                </div>
              )}
            </section>

            {/* 3. Execution Specs Grid */}
            <section className="space-y-4">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <Cpu className="h-3.5 w-3.5 text-blue-600" />
                <span>Execution Specs</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-700/80 dark:bg-slate-800/75">
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <Gauge className="h-3.5 w-3.5" />
                    <span>Difficulty</span>
                  </div>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      DIFFICULTY_STYLES[blueprint.difficulty] ??
                      'border-slate-200 bg-slate-100 text-slate-700'
                    }`}
                  >
                    {blueprint.difficulty}
                  </span>
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-700/80 dark:bg-slate-800/75">
                  <div className="mb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Target Venue
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {meta?.targetVenue}
                  </p>
                </div>
              </div>

              {meta && (
                <div className="rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-700/80 dark:bg-slate-800/75">
                  <div className="mb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Hardware / Lab Requirements
                  </div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    {meta.hardwareRequirements}
                  </p>
                </div>
              )}

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Prerequisite Math &amp; Theory</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {blueprint.prerequisites.map((prereq) => (
                    <span
                      key={prereq}
                      className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {prereq}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Recommended Tech Stack
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {blueprint.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-blue-200/80 bg-blue-50/70 px-2.5 py-1 font-mono text-[11px] font-medium text-blue-800 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Evaluation & Benchmarking Metrics */}
            <section>
              <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <Target className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>Evaluation &amp; Benchmarking Metrics</span>
              </div>
              <ul className="space-y-2">
                {blueprint.metrics.map((metric) => (
                  <li
                    key={metric}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/75 dark:text-slate-200"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{metric}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* 5. Seminal & Recent Literature */}
            <section>
              <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                <BookOpen className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                <span>Seminal &amp; Recent Literature</span>
              </div>

              {node.papers && node.papers.length > 0 ? (
                <div className="space-y-2.5">
                  {node.papers.map((paper) => {
                    const isCopied = copiedArxivId === paper.arxivId;
                    const formatted = formatPaperReference(paper.arxivId);
                    return (
                      <div
                        key={paper.arxivId}
                        className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-2xs transition hover:border-slate-300 dark:border-slate-700/80 dark:bg-slate-800/75 dark:hover:border-slate-600"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="max-w-[260px] truncate rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                            {formatted.badgeText}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {paper.year}
                          </span>
                        </div>

                        <p className="text-xs font-medium leading-snug text-slate-800 dark:text-slate-100">
                          {paper.title}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyArxiv(paper.arxivId)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" />
                                <span className="text-emerald-700">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy ID</span>
                              </>
                            )}
                          </button>

                          <a
                            href={formatted.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-blue-200/80 bg-blue-50/70 px-2.5 py-1 text-[11px] font-medium text-blue-700 transition hover:bg-blue-100"
                          >
                            <span>{formatted.linkLabel}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-200 px-3.5 py-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No arXiv preprints indexed for this node yet.
                </p>
              )}

              <p className="mt-3 rounded-xl border border-slate-200/70 bg-slate-50/75 px-3 py-2 text-[10px] leading-relaxed text-slate-500 dark:border-slate-700/70 dark:bg-slate-800/50 dark:text-slate-400">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Citations &amp; Copyright Attribution:
                </span>{' '}
                Bibliographic metadata (titles, identifiers, and years) sourced via{' '}
                <a
                  href="https://info.arxiv.org/help/api/index.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-2 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  arXiv API
                </a>
                ,{' '}
                <a
                  href="https://openalex.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-2 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  OpenAlex (CC0)
                </a>
                , and{' '}
                <a
                  href="https://www.crossref.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-slate-300 underline-offset-2 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  CrossRef
                </a>
                . No copyrighted full-text papers are mirrored; all links resolve to upstream canonical records, with rights retained by original authors and publishers.
              </p>
            </section>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
