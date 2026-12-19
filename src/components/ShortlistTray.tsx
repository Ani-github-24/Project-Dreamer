'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BookmarkCheck,
  CalendarRange,
  Check,
  Columns3,
  Cpu,
  Gauge,
  GraduationCap,
  Layers,
  Lock,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import { getComparisonMeta } from '@/data/seedOntology';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import {
  computeCompositeFitScore,
  computeDefaultFitRating,
  LAB_READINESS_OPTIONS,
  type CandidateFitRating,
  type LabReadinessLevel,
  type LockedCapstoneState,
} from '@/lib/capstonePlanner';

interface ShortlistTrayProps {
  shortlistedNodes: CSNode[];
  lockedState: LockedCapstoneState | null;
  lockedCapstoneNode: CSNode | null;
  fitRatings: Record<string, CandidateFitRating>;
  getAncestors: (nodeId: string) => CSNode[];
  onUpdateFitRating: (nodeId: string, next: CandidateFitRating) => void;
  onLockCapstone: (nodeId: string) => void;
  onOpenLockedCharter: () => void;
  onRemove: (nodeId: string) => void;
  onInspectNode: (nodeId: string) => void;
  onClearAll: () => void;
}

const MAX_SLOTS = 3;

export function ShortlistTray({
  shortlistedNodes,
  lockedState,
  lockedCapstoneNode,
  fitRatings,
  getAncestors,
  onUpdateFitRating,
  onLockCapstone,
  onOpenLockedCharter,
  onRemove,
  onInspectNode,
  onClearAll,
}: ShortlistTrayProps) {
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  useEffect(() => {
    if (!isCompareOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsCompareOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isCompareOpen]);

  const effectiveRatings = useMemo(() => {
    const map = new Map<string, { rating: CandidateFitRating; score: number }>();
    for (const node of shortlistedNodes) {
      const rating = fitRatings[node.id] ?? computeDefaultFitRating(node);
      map.set(node.id, {
        rating,
        score: computeCompositeFitScore(rating),
      });
    }
    return map;
  }, [shortlistedNodes, fitRatings]);

  const topScore = useMemo(() => {
    let best = -1;
    for (const entry of effectiveRatings.values()) {
      best = Math.max(best, entry.score);
    }
    return best;
  }, [effectiveRatings]);

  const canCompare = shortlistedNodes.length >= 2;

  return (
    <>
      {/* Persistent Bottom-Left 3-Slot Floating Shortlist Tray */}
      <div className="pointer-events-auto relative z-30 flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/88 p-3 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.16)] backdrop-blur-md sm:w-[356px] dark:border-slate-700/80 dark:bg-slate-900/90 dark:shadow-[0_18px_42px_-16px_rgba(0,0,0,0.75)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[11px] font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-200">
              Capstone Shortlist
            </span>
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {shortlistedNodes.length}/{MAX_SLOTS}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {shortlistedNodes.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-full px-2 py-0.5 text-[10px] font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                Clear
              </button>
            )}

            <button
              type="button"
              disabled={!canCompare}
              onClick={() => setIsCompareOpen(true)}
              title={
                canCompare
                  ? 'Compare shortlisted candidates side-by-side'
                  : 'Bookmark at least 2 capstone nodes to compare'
              }
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                canCompare
                  ? 'bg-slate-900 text-white shadow-xs hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white'
                  : 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
              }`}
            >
              <Columns3 className="h-3 w-3" />
              <span>Compare Candidates</span>
            </button>
          </div>
        </div>

        {/* Locked-In Capstone Status Pill (handles both resolved and orphan locks) */}
        {lockedCapstoneNode ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200/90 bg-emerald-50/85 px-2.5 py-1.5 dark:border-emerald-700/75 dark:bg-emerald-950/60">
            <div className="flex min-w-0 items-center gap-1.5">
              <Lock className="h-3 w-3 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span className="truncate text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
                Locked: {lockedCapstoneNode.label}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenLockedCharter}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-semibold text-white transition hover:bg-emerald-800"
            >
              <CalendarRange className="h-2.5 w-2.5" />
              <span>4-Sem Plan</span>
            </button>
          </div>
        ) : lockedState ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-2.5 py-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <AlertTriangle className="h-3 w-3 shrink-0 text-amber-700" />
              <span className="truncate text-[11px] font-semibold text-amber-900">
                Locked node missing: {lockedState.nodeId}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenLockedCharter}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-700 px-2 py-0.5 text-[10px] font-semibold text-white transition hover:bg-amber-800"
            >
              <span>Resolve</span>
            </button>
          </div>
        ) : null}

        {/* 3 Slots */}
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: MAX_SLOTS }, (_, slotIdx) => {
            const node = shortlistedNodes[slotIdx];
            if (!node) {
              return (
                <div
                  key={`empty-slot-${slotIdx}`}
                  className="flex h-12 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-2 text-center text-[10px] font-medium text-slate-400 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-500"
                >
                  Slot {slotIdx + 1}
                </div>
              );
            }

            const theme = CATEGORY_THEMES[node.category];
            const isLocked = lockedCapstoneNode?.id === node.id;

            return (
              <div
                key={node.id}
                className={`group relative flex h-12 items-center gap-1.5 rounded-xl border px-2 py-1.5 shadow-2xs transition ${
                  isLocked
                    ? 'border-emerald-400 bg-emerald-50/60 dark:border-emerald-600 dark:bg-emerald-950/55'
                    : 'border-slate-200/90 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/90 dark:hover:border-slate-600'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onInspectNode(node.id)}
                  title={`${node.label} — inspect blueprint`}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                >
                  <span
                    style={{
                      background: theme.dotBackground,
                      boxShadow: theme.dotGlow,
                    }}
                    className="h-2 w-2 shrink-0 rounded-full"
                  />
                  <span className="line-clamp-2 text-[10px] font-semibold leading-tight text-slate-800 group-hover:text-slate-950 dark:text-slate-100 dark:group-hover:text-white">
                    {node.label}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemove(node.id)}
                  aria-label={`Remove ${node.label} from shortlist`}
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-700 dark:hover:text-white"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix Modal */}
      <AnimatePresence>
        {isCompareOpen && shortlistedNodes.length >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCompareOpen(false)}
            onWheel={(e) => e.stopPropagation()}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm dark:bg-black/65"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Shortlisted Capstone Candidates Comparison"
              className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              {/* Modal Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950">
                    <Columns3 className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      Capstone Candidate Comparison &amp; Fit Scoring
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Score lab readiness, team skill fit, and novelty across {shortlistedNodes.length} candidates, then lock in your 2-year topic
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCompareOpen(false)}
                  aria-label="Close comparison modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Responsive Comparison Body: stacked cards on small screens, sticky matrix on md+ */}
              <div className="min-h-0 max-h-[calc(90vh-88px)] flex-1 overflow-auto overscroll-contain p-4 sm:p-6">
                {/* Mobile / Narrow Viewport Stacked Candidate Cards (zero clipping) */}
                <div className="space-y-4 md:hidden">
                  {shortlistedNodes.map((node) => {
                    const theme = CATEGORY_THEMES[node.category];
                    const fitEntry = effectiveRatings.get(node.id)!;
                    const current = fitEntry.rating;
                    const isTop = fitEntry.score === topScore;
                    const isLocked = lockedCapstoneNode?.id === node.id;
                    const domainPath = getAncestors(node.id)
                      .map((a) => a.label)
                      .join(' › ');

                    return (
                      <div
                        key={`mobile-card-${node.id}`}
                        className={`rounded-2xl border p-4 ${
                          isLocked
                            ? 'border-emerald-400 bg-emerald-50/40'
                            : isTop
                              ? 'border-blue-300 bg-blue-50/25'
                              : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${theme.badgeClass}`}
                          >
                            <span
                              style={{ background: theme.dotBackground }}
                              className="h-1.5 w-1.5 rounded-full"
                            />
                            {theme.shortLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {isTop && (
                              <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                <Award className="h-2.5 w-2.5" />
                                Top Fit
                              </span>
                            )}
                            <span className="rounded-full bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                              {fitEntry.score}/100
                            </span>
                          </div>
                        </div>

                        <h3 className="text-sm font-bold text-slate-900">
                          {node.label}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {domainPath}
                        </p>
                        {node.capstoneBlueprint && (
                          <p className="mt-1 text-xs font-medium text-slate-700">
                            {node.capstoneBlueprint.title}
                          </p>
                        )}

                        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3 text-xs">
                          <div>
                            <p className="mb-1 text-[10px] font-semibold text-slate-500 uppercase">
                              Lab Readiness
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {LAB_READINESS_OPTIONS.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    onUpdateFitRating(node.id, {
                                      ...current,
                                      labReadiness: opt.value as LabReadinessLevel,
                                    })
                                  }
                                  className={`rounded-lg px-2 py-1 text-[10px] font-semibold ${
                                    current.labReadiness === opt.value
                                      ? 'bg-slate-900 text-white'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {opt.shortLabel}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-4">
                            <div>
                              <p className="mb-1 text-[10px] font-semibold text-slate-500 uppercase">
                                Skill Fit (1–5)
                              </p>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((val) => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() =>
                                      onUpdateFitRating(node.id, {
                                        ...current,
                                        skillAlignment: val,
                                      })
                                    }
                                    className={`h-6 w-6 rounded-md font-mono text-[11px] font-bold ${
                                      current.skillAlignment === val
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {val}
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <p className="mb-1 text-[10px] font-semibold text-slate-500 uppercase">
                                Novelty (1–5)
                              </p>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((val) => (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() =>
                                      onUpdateFitRating(node.id, {
                                        ...current,
                                        noveltySignal: val,
                                      })
                                    }
                                    className={`h-6 w-6 rounded-md font-mono text-[11px] font-bold ${
                                      current.noveltySignal === val
                                        ? 'bg-violet-600 text-white'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {val}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-600">
                            <span className="font-semibold text-slate-800">
                              Difficulty &amp; Hardware:
                            </span>{' '}
                            {node.capstoneBlueprint?.difficulty ?? '—'} •{' '}
                            {getComparisonMeta(node).hardwareRequirements}
                          </p>
                          <p className="text-[11px] font-semibold text-emerald-700">
                            Venue: {getComparisonMeta(node).targetVenue}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              setIsCompareOpen(false);
                              onInspectNode(node.id);
                            }}
                            className="text-xs font-semibold text-blue-600"
                          >
                            Blueprint →
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCompareOpen(false);
                              onLockCapstone(node.id);
                            }}
                            className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <Lock className="h-3 w-3 text-emerald-300" />
                            <span>
                              {isLocked ? 'Locked (View Plan)' : 'Lock In as Capstone Topic'}
                            </span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Side-by-Side Comparison Matrix */}
                <div className="hidden md:block">
                <table className="w-full table-fixed border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <th className="sticky left-0 z-10 w-48 bg-white pb-4 pr-4 align-bottom text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:bg-slate-900">
                        Evaluation Axis
                      </th>
                      {shortlistedNodes.map((node) => {
                        const theme = CATEGORY_THEMES[node.category];
                        const fitEntry = effectiveRatings.get(node.id)!;
                        const isTop = fitEntry.score === topScore;
                        const isLocked = lockedCapstoneNode?.id === node.id;
                        const domainPath = getAncestors(node.id)
                          .map((a) => a.label)
                          .join(' › ');

                        return (
                          <th key={node.id} className="pb-4 px-3 align-top">
                            <div
                              className={`rounded-2xl border p-3.5 ${
                                isLocked
                                  ? 'border-emerald-400 bg-emerald-50/50 dark:border-emerald-600 dark:bg-emerald-950/55'
                                  : isTop
                                    ? 'border-blue-300 bg-blue-50/35 dark:border-blue-600 dark:bg-blue-950/45'
                                    : 'border-slate-200/90 bg-slate-50/75 dark:border-slate-700 dark:bg-slate-800/75'
                              }`}
                            >
                              <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${theme.badgeClass}`}
                                >
                                  <span
                                    style={{ background: theme.dotBackground }}
                                    className="h-1.5 w-1.5 rounded-full"
                                  />
                                  {theme.shortLabel}
                                </span>

                                <div className="flex items-center gap-1.5">
                                  {isTop && (
                                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                      <Award className="h-2.5 w-2.5" />
                                      Top Fit
                                    </span>
                                  )}
                                  <span className="rounded-full bg-slate-900 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                                    {fitEntry.score}/100
                                  </span>
                                </div>
                              </div>

                              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {node.label}
                              </p>
                              <p className="mt-0.5 line-clamp-1 text-[10px] font-medium text-slate-400 dark:text-slate-500">
                                {domainPath}
                              </p>

                              {node.capstoneBlueprint && (
                                <p className="mt-1.5 line-clamp-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                                  {node.capstoneBlueprint.title}
                                </p>
                              )}

                              <div className="mt-3 flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsCompareOpen(false);
                                    onInspectNode(node.id);
                                  }}
                                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                                >
                                  Blueprint →
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsCompareOpen(false);
                                    onLockCapstone(node.id);
                                  }}
                                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                                    isLocked
                                      ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                      : 'bg-slate-900 text-white hover:bg-slate-800'
                                  }`}
                                >
                                  {isLocked ? (
                                    <>
                                      <Check className="h-3 w-3" />
                                      <span>Locked (View Plan)</span>
                                    </>
                                  ) : (
                                    <>
                                      <Lock className="h-3 w-3 text-emerald-300" />
                                      <span>Lock In as Capstone Topic</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
                    {/* Interactive Team & Lab Fit Scoring Section */}
                    <tr className="bg-slate-50/50 dark:bg-slate-950/40">
                      <td className="py-3.5 pr-4 font-semibold text-slate-700 dark:text-slate-200">
                        <span className="inline-flex items-center gap-1.5">
                          <Cpu className="h-3.5 w-3.5 text-blue-600" />
                          Lab Readiness (Team Fit)
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => {
                        const current = effectiveRatings.get(node.id)!.rating;
                        return (
                          <td key={node.id} className="px-3 py-3.5">
                            <div className="flex flex-wrap gap-1">
                              {LAB_READINESS_OPTIONS.map((opt) => {
                                const selected = current.labReadiness === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      onUpdateFitRating(node.id, {
                                        ...current,
                                        labReadiness: opt.value as LabReadinessLevel,
                                      })
                                    }
                                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold transition ${
                                      selected
                                        ? 'bg-slate-900 text-white'
                                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    {opt.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        );
                      })}
                    </tr>

                    <tr className="bg-slate-50/50 dark:bg-slate-950/40">
                      <td className="py-3.5 pr-4 font-semibold text-slate-700 dark:text-slate-200">
                        <span className="inline-flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5 text-emerald-600" />
                          Team Skill Alignment (1–5)
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => {
                        const current = effectiveRatings.get(node.id)!.rating;
                        return (
                          <td key={node.id} className="px-3 py-3.5">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    onUpdateFitRating(node.id, {
                                      ...current,
                                      skillAlignment: val,
                                    })
                                  }
                                  className={`h-6 w-6 rounded-md font-mono text-[11px] font-bold transition ${
                                    current.skillAlignment === val
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {val}
                                </button>
                              ))}
                            </div>
                          </td>
                        );
                      })}
                    </tr>

                    <tr className="bg-slate-50/50 dark:bg-slate-950/40">
                      <td className="py-3.5 pr-4 font-semibold text-slate-700 dark:text-slate-200">
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                          Novelty / Open-Gap Signal (1–5)
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => {
                        const current = effectiveRatings.get(node.id)!.rating;
                        return (
                          <td key={node.id} className="px-3 py-3.5">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((val) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() =>
                                    onUpdateFitRating(node.id, {
                                      ...current,
                                      noveltySignal: val,
                                    })
                                  }
                                  className={`h-6 w-6 rounded-md font-mono text-[11px] font-bold transition ${
                                    current.noveltySignal === val
                                      ? 'bg-violet-600 text-white'
                                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {val}
                                </button>
                              ))}
                            </div>
                          </td>
                        );
                      })}
                    </tr>

                    {/* Core Attributes */}
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-slate-400" />
                          Category &amp; Path
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => {
                        const theme = CATEGORY_THEMES[node.category];
                        const domainPath = getAncestors(node.id)
                          .map((a) => a.label)
                          .join(' › ');
                        return (
                          <td key={node.id} className="px-3 py-3.5 text-slate-700">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.badgeClass}`}
                            >
                              <span
                                style={{ background: theme.dotBackground }}
                                className="h-1.5 w-1.5 rounded-full"
                              />
                              {theme.label}
                            </span>
                            <p className="mt-1 text-[11px] text-slate-500">
                              {domainPath}
                            </p>
                          </td>
                        );
                      })}
                    </tr>

                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5 text-slate-400" />
                          Difficulty &amp; Hardware Specs
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 leading-relaxed text-slate-700 dark:text-slate-300">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {node.capstoneBlueprint?.difficulty ?? '—'}
                          </span>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {getComparisonMeta(node).hardwareRequirements}
                          </p>
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="sticky left-0 bg-white py-3.5 pr-4 font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                          Recommended Tech Stack
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 align-top">
                          <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto pr-1">
                            {node.capstoneBlueprint?.techStack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-blue-200/80 bg-blue-50/70 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-800 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="sticky left-0 bg-white py-3.5 pr-4 font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                          Prerequisites
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 align-top">
                          <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto pr-1">
                            {node.capstoneBlueprint?.prerequisites.map((req) => (
                              <span
                                key={req}
                                className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              >
                                {req}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="sticky left-0 bg-white py-3.5 pr-4 font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Target className="h-3.5 w-3.5 text-slate-400" />
                          Target Evaluation Metrics
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 align-top">
                          <ul className="max-h-36 space-y-1 overflow-y-auto pr-1 text-[11px] text-slate-700 dark:text-slate-300">
                            {node.capstoneBlueprint?.metrics.map((m) => (
                              <li key={m} className="flex items-start gap-1.5">
                                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                                <span className="break-words">{m}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      ))}
                    </tr>

                    <tr>
                      <td className="sticky left-0 bg-white py-3.5 pr-4 font-semibold text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 text-slate-400" />
                          Target Publication Venue
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 font-semibold text-emerald-700 dark:text-emerald-400">
                          {getComparisonMeta(node).targetVenue}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
