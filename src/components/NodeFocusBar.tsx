'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Layers, Sparkles } from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';

interface NodeFocusBarProps {
  node: CSNode;
  isHoveredPreview: boolean;
  childCount: number;
  onInspectBlueprint?: (nodeId: string) => void;
}

export function NodeFocusBar({
  node,
  isHoveredPreview,
  childCount,
  onInspectBlueprint,
}: NodeFocusBarProps) {
  const theme = CATEGORY_THEMES[node.category];

  return (
    <div className="pointer-events-none relative z-30 flex min-w-0 flex-1 justify-end">
      <AnimatePresence mode="wait">
        <motion.div
          key={node.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="pointer-events-auto flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/88 px-4 py-3 shadow-[0_14px_38px_-14px_rgba(15,23,42,0.16)] backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:gap-4 dark:border-slate-700/80 dark:bg-slate-900/90 dark:shadow-[0_18px_42px_-16px_rgba(0,0,0,0.75)]"
        >
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${theme.badgeClass}`}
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

              <span className="font-mono text-[10px] text-slate-400">
                {isHoveredPreview ? 'PREVIEW' : 'FOCUS'} • D{node.depth}
              </span>
            </div>

            <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {node.label}
            </h2>

            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {node.summary}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
            {node.hasChildren ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Layers className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                {childCount} {childCount === 1 ? 'sub-domain' : 'sub-domains'}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onInspectBlueprint?.(node.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-700/70 dark:bg-emerald-950/75 dark:text-emerald-300 dark:hover:bg-emerald-900/80"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                {node.capstoneBlueprint
                  ? `${node.capstoneBlueprint.difficulty} Blueprint`
                  : 'Terminal Leaf'}
              </button>
            )}

            {node.papers && node.papers.length > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500">
                <BookOpen className="h-3 w-3 text-slate-400" />
                {node.papers.length} {node.papers.length === 1 ? 'paper' : 'papers'}
              </span>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
