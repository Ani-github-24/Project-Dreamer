'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronRight, Compass, Moon, RotateCcw, Sun } from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';

interface BreadcrumbNavProps {
  ancestors: CSNode[];
  isDark?: boolean;
  onToggleTheme?: () => void;
  onSelectNode: (nodeId: string) => void;
  onStepUp: () => void;
  onResetRoot: () => void;
  rightSlot?: React.ReactNode;
}

export function BreadcrumbNav({
  ancestors,
  isDark = false,
  onToggleTheme,
  onSelectNode,
  onStepUp,
  onResetRoot,
  rightSlot,
}: BreadcrumbNavProps) {
  const canAscend = ancestors.length > 1;
  const activeNode = ancestors[ancestors.length - 1];

  return (
    <header className="pointer-events-none relative z-30 flex flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
      {/* Top-Left Floating Glassmorphic Breadcrumb Pill Bar */}
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/80 px-3 py-1.5 shadow-[0_8px_28px_-10px_rgba(15,23,42,0.12)] backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/85 dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.65)]">
        <button
          type="button"
          onClick={onResetRoot}
          title="Return to Computer Science root"
          className="flex items-center gap-1.5 rounded-full pr-1.5 text-slate-700 transition hover:text-slate-950 dark:text-slate-200 dark:hover:text-white"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500/15 to-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/25 dark:from-cyan-500/25 dark:to-emerald-500/25 dark:text-emerald-300 dark:ring-emerald-400/35">
            <Compass className="h-3.5 w-3.5" />
          </span>
          <span className="hidden text-[11px] font-semibold tracking-wider text-slate-600 uppercase sm:inline dark:text-slate-300">
            Project Dreamer
          </span>
        </button>

        <span className="hidden h-4 w-px bg-slate-200 sm:inline-block dark:bg-slate-700" aria-hidden="true" />

        <nav aria-label="Domain taxonomy breadcrumb" className="flex flex-wrap items-center gap-0.5">
          <AnimatePresence initial={false} mode="popLayout">
            {ancestors.map((crumb, index) => {
              const isLast = index === ancestors.length - 1;
              const theme = CATEGORY_THEMES[crumb.category];

              return (
                <motion.div
                  key={crumb.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92, x: -4 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.92, x: -4 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="flex items-center gap-0.5"
                >
                  {index > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectNode(crumb.id)}
                    disabled={isLast}
                    className={`group flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                      isLast
                        ? 'cursor-default bg-slate-900 text-white shadow-xs dark:bg-slate-100 dark:text-slate-950'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <span
                      style={{ background: theme.dotBackground }}
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        isLast ? 'opacity-100' : 'opacity-75 group-hover:opacity-100'
                      }`}
                    />
                    <span className="max-w-[130px] truncate sm:max-w-[190px]">
                      {crumb.label}
                    </span>
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </nav>
      </div>

      {/* Top-Right: Theme Toggle + Search + Depth pill + Subtle Back / Up One Level Trigger */}
      <div className="pointer-events-auto flex items-center gap-2">
        {onToggleTheme && (
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/90 bg-white/85 text-slate-600 shadow-xs backdrop-blur-md transition hover:border-slate-300 hover:bg-white hover:text-slate-950 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-amber-200"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        )}
        {rightSlot}
        {activeNode && (
          <div className="hidden items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/80 px-3 py-1.5 font-mono text-[11px] text-slate-500 shadow-xs backdrop-blur-md md:flex dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-400">
            <span>DEPTH</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {String(activeNode.depth).padStart(2, '0')}
            </span>
          </div>
        )}

        {canAscend && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              onClick={onStepUp}
              title="Back / Up One Level (Esc)"
              className="flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-md transition hover:border-slate-300 hover:bg-white hover:text-slate-950 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
              <span>Up One Level</span>
            </button>

            <button
              type="button"
              onClick={onResetRoot}
              title="Reset to Root"
              className="flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/75 px-2.5 py-1.5 text-xs font-medium text-slate-500 backdrop-blur-md transition hover:border-slate-300 hover:bg-white hover:text-slate-900 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </div>
    </header>
  );
}
