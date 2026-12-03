'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CalendarRange,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lock,
  Unlock,
  X,
} from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import { formatPaperReference } from '@/lib/paperLinks';
import {
  buildCapstoneCharterMarkdown,
  buildFourSemesterRoadmap,
  computeCompositeFitScore,
  computeDefaultFitRating,
  type CandidateFitRating,
  type LockedCapstoneState,
} from '@/lib/capstonePlanner';

interface CapstoneLockModalProps {
  isOpen: boolean;
  lockedState: LockedCapstoneState | null;
  lockedNode: CSNode | null;
  ancestors: CSNode[];
  fitRating?: CandidateFitRating;
  onClose: () => void;
  onUpdateLockedState: (next: LockedCapstoneState) => void;
  onUnlock: () => void;
}

export function CapstoneLockModal({
  isOpen,
  lockedState,
  lockedNode,
  ancestors,
  fitRating,
  onClose,
  onUpdateLockedState,
  onUnlock,
}: CapstoneLockModalProps) {
  const [selectedSemesterIdx, setSelectedSemesterIdx] = useState<number | 'all'>(0);
  const [copiedFlag, setCopiedFlag] = useState(false);
  const [downloadedFlag, setDownloadedFlag] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isOpen, onClose]);

  const roadmap = useMemo(() => {
    if (!lockedNode) return [];
    return buildFourSemesterRoadmap(lockedNode, lockedState?.targetVenue);
  }, [lockedNode, lockedState?.targetVenue]);

  if (!lockedNode || !lockedState) return null;

  const theme = CATEGORY_THEMES[lockedNode.category];
  const effectiveRating = fitRating ?? computeDefaultFitRating(lockedNode);
  const compositeScore = computeCompositeFitScore(effectiveRating);
  const pathStr =
    ancestors.map((a) => a.label).join(' › ') || lockedNode.label;

  const handleCopyCharter = async () => {
    try {
      const md = buildCapstoneCharterMarkdown({
        node: lockedNode,
        ancestors,
        lockedState,
        fitRating: effectiveRating,
      });
      await navigator.clipboard.writeText(md);
      setCopiedFlag(true);
      setTimeout(() => setCopiedFlag(false), 2000);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  const handleDownloadCharter = () => {
    const md = buildCapstoneCharterMarkdown({
      node: lockedNode,
      ancestors,
      lockedState,
      fitRating: effectiveRating,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${lockedNode.id}-capstone-charter.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    setDownloadedFlag(true);
    setTimeout(() => setDownloadedFlag(false), 2000);
  };

  const visibleSemesters =
    selectedSemesterIdx === 'all'
      ? roadmap
      : roadmap.slice(selectedSemesterIdx, selectedSemesterIdx + 1);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Locked-In 2-Year Capstone Charter and Roadmap"
            className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
                    <Lock className="h-2.5 w-2.5" />
                    Locked Capstone Topic
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${theme.badgeClass}`}
                  >
                    <span
                      style={{ background: theme.dotBackground }}
                      className="h-1.5 w-1.5 rounded-full"
                    />
                    {theme.label}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                    Fit Score: {compositeScore}/100
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-950 sm:text-lg">
                  {lockedNode.capstoneBlueprint?.title ?? lockedNode.label}
                </h2>
                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {pathStr}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyCharter()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {copiedFlag ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied Charter</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500" />
                      <span>Copy Charter (.md)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadCharter}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
                >
                  {downloadedFlag ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Downloaded .md</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5 text-emerald-300" />
                      <span>Download Charter (.md)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onUnlock}
                  title="Unlock topic to choose another candidate"
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Unlock</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Capstone Charter"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {/* Team & Lab Context Inputs (Persisted in localStorage) */}
              <section className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4">
                <p className="mb-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Team &amp; Lab Configuration (Included in Charter &amp; JSON Backup)
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="locked-team-size"
                      className="mb-1 block text-[11px] font-medium text-slate-600"
                    >
                      Team Size
                    </label>
                    <input
                      id="locked-team-size"
                      type="text"
                      value={lockedState.teamSize}
                      onChange={(e) =>
                        onUpdateLockedState({
                          ...lockedState,
                          teamSize: e.target.value,
                        })
                      }
                      placeholder="e.g. 3 Senior Undergrads"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-slate-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="locked-hardware"
                      className="mb-1 block text-[11px] font-medium text-slate-600"
                    >
                      Available Hardware / Lab
                    </label>
                    <input
                      id="locked-hardware"
                      type="text"
                      value={lockedState.availableHardware}
                      onChange={(e) =>
                        onUpdateLockedState({
                          ...lockedState,
                          availableHardware: e.target.value,
                        })
                      }
                      placeholder="e.g. 2x RTX 4090 / Xilinx FPGA"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-slate-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="locked-venue"
                      className="mb-1 block text-[11px] font-medium text-slate-600"
                    >
                      Target Venue (IEEE / ACM / USENIX / arXiv)
                    </label>
                    <input
                      id="locked-venue"
                      type="text"
                      value={lockedState.targetVenue}
                      onChange={(e) =>
                        onUpdateLockedState({
                          ...lockedState,
                          targetVenue: e.target.value,
                        })
                      }
                      placeholder="e.g. USENIX OSDI / arXiv"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label
                    htmlFor="locked-advisor-notes"
                    className="mb-1 block text-[11px] font-medium text-slate-600"
                  >
                    Faculty Advisor Notes &amp; Scope Boundaries
                  </label>
                  <textarea
                    id="locked-advisor-notes"
                    rows={2}
                    value={lockedState.advisorNotes}
                    onChange={(e) =>
                      onUpdateLockedState({
                        ...lockedState,
                        advisorNotes: e.target.value,
                      })
                    }
                    placeholder="Capture advisor feedback, dataset constraints, or Semester 1 lab access approvals..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </section>

              {/* 4-Semester Capstone Roadmap */}
              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CalendarRange className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      4-Semester Capstone Execution Roadmap
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
                    {roadmap.map((sem, idx) => (
                      <button
                        key={sem.semester}
                        type="button"
                        onClick={() => setSelectedSemesterIdx(idx)}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                          selectedSemesterIdx === idx
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:bg-white hover:text-slate-900'
                        }`}
                      >
                        {sem.semester}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setSelectedSemesterIdx('all')}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        selectedSemesterIdx === 'all'
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      All 4
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {visibleSemesters.map((sem) => (
                    <div
                      key={sem.semester}
                      className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200/80">
                            {sem.semester}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900">
                            {sem.phaseTitle}
                          </h4>
                        </div>
                      </div>

                      <p className="mb-3 text-xs leading-relaxed text-slate-600">
                        {sem.objective}
                      </p>

                      <ul className="space-y-2">
                        {sem.tasks.map((task) => (
                          <li
                            key={task}
                            className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-700"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3 py-2 text-[11px] text-blue-900">
                        <span className="font-bold">Milestone Exit Gate:</span>{' '}
                        {sem.exitGate}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Grounded Literature Quick Reference */}
              {lockedNode.papers && lockedNode.papers.length > 0 && (
                <section className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <BookOpen className="h-3.5 w-3.5 text-violet-600" />
                    <span>Semester 1 Grounded Reading List</span>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {lockedNode.papers.map((p) => {
                      const ref = formatPaperReference(p.arxivId);
                      return (
                        <li key={p.arxivId} className="flex flex-wrap items-baseline gap-2">
                          <span className="font-mono text-[11px] font-semibold text-slate-600">
                            [{ref.badgeText}]
                          </span>
                          <span>{p.title}</span>
                          <span className="font-mono text-[10px] text-slate-400">
                            ({p.year})
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
