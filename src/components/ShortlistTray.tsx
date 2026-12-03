'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookmarkCheck,
  Columns3,
  Cpu,
  Gauge,
  GraduationCap,
  Layers,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import { getComparisonMeta } from '@/data/seedOntology';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';

interface ShortlistTrayProps {
  shortlistedNodes: CSNode[];
  onRemove: (nodeId: string) => void;
  onInspectNode: (nodeId: string) => void;
  onClearAll: () => void;
}

const MAX_SLOTS = 3;

export function ShortlistTray({
  shortlistedNodes,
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

  const canCompare = shortlistedNodes.length >= 2;

  return (
    <>
      {/* Persistent Bottom-Left 3-Slot Floating Shortlist Tray */}
      <div className="pointer-events-auto relative z-30 flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/88 p-3 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.16)] backdrop-blur-md sm:w-[340px]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span className="text-[11px] font-semibold tracking-wide text-slate-700 uppercase">
              Capstone Shortlist
            </span>
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
              {shortlistedNodes.length}/{MAX_SLOTS}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {shortlistedNodes.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-full px-2 py-0.5 text-[10px] font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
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
                  ? 'bg-slate-900 text-white shadow-xs hover:bg-slate-800'
                  : 'cursor-not-allowed bg-slate-100 text-slate-400'
              }`}
            >
              <Columns3 className="h-3 w-3" />
              <span>Compare Candidates</span>
            </button>
          </div>
        </div>

        {/* 3 Slots */}
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: MAX_SLOTS }, (_, slotIdx) => {
            const node = shortlistedNodes[slotIdx];
            if (!node) {
              return (
                <div
                  key={`empty-slot-${slotIdx}`}
                  className="flex h-12 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-2 text-center text-[10px] font-medium text-slate-400"
                >
                  Slot {slotIdx + 1}
                </div>
              );
            }

            const theme = CATEGORY_THEMES[node.category];

            return (
              <div
                key={node.id}
                className="group relative flex h-12 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 shadow-2xs transition hover:border-slate-300"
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
                  <span className="line-clamp-2 text-[10px] font-semibold leading-tight text-slate-800 group-hover:text-slate-950">
                    {node.label}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemove(node.id)}
                  aria-label={`Remove ${node.label} from shortlist`}
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison Modal */}
      <AnimatePresence>
        {isCompareOpen && shortlistedNodes.length >= 2 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCompareOpen(false)}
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
              aria-label="Shortlisted Capstone Candidates Comparison"
              className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Columns3 className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Capstone Candidate Comparison Matrix
                    </h2>
                    <p className="text-xs text-slate-500">
                      Evaluating {shortlistedNodes.length} shortlisted research directions across execution &amp; publication criteria
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCompareOpen(false)}
                  aria-label="Close comparison modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Comparison Table */}
              <div className="flex-1 overflow-auto p-6">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="w-48 pb-4 pr-4 align-bottom text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                        Evaluation Axis
                      </th>
                      {shortlistedNodes.map((node) => {
                        const theme = CATEGORY_THEMES[node.category];
                        return (
                          <th
                            key={node.id}
                            className="pb-4 px-3 align-top"
                          >
                            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/75 p-3">
                              <div className="mb-1.5 flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${theme.badgeClass}`}
                                >
                                  <span
                                    style={{ background: theme.dotBackground }}
                                    className="h-1.5 w-1.5 rounded-full"
                                  />
                                  {theme.shortLabel}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsCompareOpen(false);
                                    onInspectNode(node.id);
                                  }}
                                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                                >
                                  Inspect →
                                </button>
                              </div>
                              <p className="text-sm font-bold text-slate-900">
                                {node.label}
                              </p>
                              {node.capstoneBlueprint && (
                                <p className="mt-1 line-clamp-2 text-[11px] font-medium text-slate-500">
                                  {node.capstoneBlueprint.title}
                                </p>
                              )}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 text-xs">
                    {/* 1. Domain Category */}
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5 text-slate-400" />
                          Domain Category
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => {
                        const theme = CATEGORY_THEMES[node.category];
                        return (
                          <td key={node.id} className="px-3 py-3.5 text-slate-800">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${theme.badgeClass}`}
                            >
                              <span
                                style={{ background: theme.dotBackground }}
                                className="h-1.5 w-1.5 rounded-full"
                              />
                              {theme.label}
                            </span>
                          </td>
                        );
                      })}
                    </tr>

                    {/* 2. Hardware / Lab Requirements */}
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Cpu className="h-3.5 w-3.5 text-slate-400" />
                          Hardware / Lab Requirements
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 leading-relaxed text-slate-700">
                          {getComparisonMeta(node).hardwareRequirements}
                        </td>
                      ))}
                    </tr>

                    {/* 3. Core Tech Stack */}
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                          Core Tech Stack
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {node.capstoneBlueprint?.techStack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-blue-200/80 bg-blue-50/70 px-2 py-0.5 font-mono text-[10px] font-medium text-blue-800"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* 4. Theoretical Prerequisites */}
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                          Theoretical Prerequisites
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {node.capstoneBlueprint?.prerequisites.map((req) => (
                              <span
                                key={req}
                                className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700"
                              >
                                {req}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* 5. Difficulty */}
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Gauge className="h-3.5 w-3.5 text-slate-400" />
                          Difficulty
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 font-semibold text-slate-900">
                          {node.capstoneBlueprint?.difficulty ?? '—'}
                        </td>
                      ))}
                    </tr>

                    {/* 6. Target Publication Venue */}
                    <tr>
                      <td className="py-3.5 pr-4 font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 text-slate-400" />
                          Target Publication Venue
                        </span>
                      </td>
                      {shortlistedNodes.map((node) => (
                        <td key={node.id} className="px-3 py-3.5 font-semibold text-emerald-700">
                          {getComparisonMeta(node).targetVenue}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
