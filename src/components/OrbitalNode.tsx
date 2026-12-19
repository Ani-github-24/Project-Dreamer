'use client';

import { motion } from 'framer-motion';
import {
  ArrowUpLeft,
  ChevronRight,
  GitBranch,
  Loader2,
  Sparkles,
  Waypoints,
} from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import type { OrbitalPoint } from '@/lib/orbitalLayout';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';

interface CenterHubNodeProps {
  node: CSNode;
  childCount: number;
  canAscend: boolean;
  isExpanding: boolean;
  entryOffset: { x: number; y: number };
  anchoredAtOrigin?: boolean;
  onAscend: () => void;
  onInspectBlueprint?: (nodeId: string) => void;
  onExpandNode?: (nodeId: string) => void;
  onHover: (nodeId: string | null) => void;
}

export function CenterHubNode({
  node,
  childCount,
  canAscend,
  isExpanding,
  entryOffset,
  anchoredAtOrigin = false,
  onAscend,
  onInspectBlueprint,
  onExpandNode,
  onHover,
}: CenterHubNodeProps) {
  const theme = CATEGORY_THEMES[node.category];

  return (
    <motion.div
      key={`hub-${node.id}`}
      initial={{
        x: entryOffset.x,
        y: entryOffset.y,
        scale: entryOffset.x !== 0 || entryOffset.y !== 0 ? 0.66 : 0.86,
        opacity: 0.75,
      }}
      animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
      exit={{ scale: 0.82, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      style={anchoredAtOrigin ? { left: 0, top: 0 } : { left: '50%', top: '50%' }}
      className="pointer-events-none absolute z-20"
    >
      <div className="-translate-x-1/2 -translate-y-1/2">
        {/* Soft ambient cyan-to-emerald radial glow ring */}
        <motion.div
          animate={{ scale: [1, 1.07, 1], opacity: [0.65, 0.9, 0.65] }}
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -inset-4 rounded-full bg-gradient-to-tr from-cyan-400/30 via-teal-300/25 to-emerald-400/35 blur-2xl"
        />

        {/* Orbital loading pulse waves when synthesizing via /api/expand */}
        {isExpanding && (
          <>
            <motion.div
              animate={{ scale: [1, 1.48], opacity: [0.65, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-cyan-400/60"
            />
            <motion.div
              animate={{ scale: [1, 1.65], opacity: [0.5, 0] }}
              transition={{
                duration: 1.5,
                delay: 0.55,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-400/50"
            />
          </>
        )}

        {/* 220px circular white card */}
        <div
          onMouseEnter={() => onHover(node.id)}
          onMouseLeave={() => onHover(null)}
          style={{
            borderColor: theme.centerBorderColor,
            boxShadow:
              '0 0 42px -4px rgba(6, 182, 212, 0.24), 0 0 60px -10px rgba(16, 185, 129, 0.22), 0 18px 40px -18px rgba(15, 23, 42, 0.16)',
          }}
          className="pointer-events-auto relative flex h-[220px] w-[220px] flex-col items-center justify-center rounded-full border-[1.5px] bg-white/95 px-5 text-center backdrop-blur-md dark:bg-slate-900/95"
        >
          {/* Category Badge */}
          <span
            className={`mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${theme.badgeClass}`}
          >
            <span
              style={{
                background: theme.dotBackground,
                boxShadow: theme.dotGlow,
              }}
              className="h-1.5 w-1.5 rounded-full"
            />
            {theme.shortLabel}
          </span>

          {/* Title */}
          <h1 className="line-clamp-2 text-[15px] font-bold leading-tight tracking-tight text-slate-900 dark:text-slate-50">
            {node.label}
          </h1>

          {/* Concise 2-line summary */}
          <p className="mt-1.5 line-clamp-2 max-w-[168px] text-[11px] leading-snug text-slate-500 dark:text-slate-400">
            {node.summary}
          </p>

          {/* Subtle metadata / Back trigger when depth > 0 */}
          <div className="mt-2.5 flex items-center gap-1.5">
            {node.hasChildren ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <GitBranch className="h-2.5 w-2.5 text-slate-500 dark:text-slate-400" />
                {childCount} {childCount === 1 ? 'node' : 'nodes'}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onInspectBlueprint?.(node.id)}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80 transition hover:bg-emerald-100 dark:bg-emerald-950/80 dark:text-emerald-300 dark:ring-emerald-700/80 dark:hover:bg-emerald-900/80"
              >
                <Sparkles className="h-2.5 w-2.5" />
                Blueprint
              </button>
            )}

            {canAscend && (
              <button
                type="button"
                onClick={onAscend}
                title="Back / Up One Level"
                className="inline-flex items-center gap-0.5 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <ArrowUpLeft className="h-2.5 w-2.5" />
                Back
              </button>
            )}
          </div>

          {/* Dedicated Action Pills anchored cleanly below center hub without shifting (0, 0) */}
          <div className="pointer-events-none absolute top-full left-1/2 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 pt-3">
            {isExpanding ? (
              <div className="pointer-events-auto inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-cyan-200 bg-white/95 px-4 py-1.5 text-[11px] font-semibold text-teal-800 shadow-md backdrop-blur-md dark:border-cyan-700/80 dark:bg-slate-900/95 dark:text-cyan-200">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-600 dark:text-cyan-400" />
                <span>Synthesizing sub-domains &amp; indexing arXiv literature...</span>
              </div>
            ) : (
              <>
                {node.capstoneBlueprint && onInspectBlueprint && (
                  <button
                    type="button"
                    onClick={() => onInspectBlueprint(node.id)}
                    className="pointer-events-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200/90 bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-emerald-800 shadow-md shadow-emerald-500/10 backdrop-blur-md transition hover:border-emerald-300 hover:bg-emerald-50 dark:border-emerald-700/80 dark:bg-slate-900/95 dark:text-emerald-300 dark:hover:bg-emerald-950/90"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Inspect Research Blueprint</span>
                  </button>
                )}

                {!node.hasChildren && onExpandNode && (
                  <button
                    type="button"
                    onClick={() => onExpandNode(node.id)}
                    className="pointer-events-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 bg-slate-900 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-md backdrop-blur-md transition hover:bg-slate-800 dark:border-slate-700 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
                  >
                    <Waypoints className="h-3.5 w-3.5 text-cyan-300 dark:text-cyan-700" />
                    <span>Explore Deeper Sub-Components / Bottlenecks</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface SatelliteNodeProps {
  node: CSNode;
  point: OrbitalPoint;
  childCount: number;
  index: number;
  isDimmed: boolean;
  isKeyboardFocused: boolean;
  anchoredAtOrigin?: boolean;
  onSelect: (nodeId: string, originPoint: OrbitalPoint) => void;
  onHover: (nodeId: string | null) => void;
}

export function SatelliteNode({
  node,
  point,
  childCount,
  index,
  isDimmed,
  isKeyboardFocused,
  anchoredAtOrigin = false,
  onSelect,
  onHover,
}: SatelliteNodeProps) {
  const theme = CATEGORY_THEMES[node.category];

  return (
    <motion.div
      initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
      animate={{
        x: point.x,
        y: point.y,
        scale: isDimmed ? 0.94 : 1,
        opacity: isDimmed ? 0.3 : 1,
      }}
      exit={{
        x: point.x * 0.35,
        y: point.y * 0.35,
        scale: 0.4,
        opacity: 0,
      }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 26,
        delay: Math.min(index * 0.014, 0.35),
      }}
      style={anchoredAtOrigin ? { left: 0, top: 0 } : { left: '50%', top: '50%' }}
      className="pointer-events-none absolute z-10"
    >
      <div className="-translate-x-1/2 -translate-y-1/2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.06, y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 400, damping: 24 }}
          onClick={() => onSelect(node.id, point)}
          onMouseEnter={() => onHover(node.id)}
          onMouseLeave={() => onHover(null)}
          onFocus={() => onHover(node.id)}
          onBlur={() => onHover(null)}
          style={{ boxShadow: theme.pillShadow }}
          className={`pointer-events-auto group relative flex h-[140px] w-[140px] cursor-pointer flex-col items-center justify-center rounded-[44px] border bg-white/95 px-3.5 text-center backdrop-blur-md transition-colors dark:bg-slate-900/92 ${
            theme.borderClass
          } ${isKeyboardFocused ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-[#FAFAFC] dark:ring-offset-[#070B14]' : ''}`}
        >
          {/* Glowing category indicator dot */}
          <span
            style={{
              background: theme.dotBackground,
              boxShadow: theme.dotGlow,
            }}
            className="mb-2 h-2.5 w-2.5 shrink-0 rounded-full"
          />

          {/* Node Title */}
          <span className="line-clamp-3 text-[12px] font-semibold leading-snug text-slate-800 group-hover:text-slate-950 dark:text-slate-100 dark:group-hover:text-white">
            {node.label}
          </span>

          {/* Subtle branch/leaf/AI affordance */}
          <span className="mt-1.5 inline-flex items-center gap-0.5 text-[10px] font-medium text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300">
            {node.hasChildren ? (
              <>
                <span>
                  {childCount > 0 ? `${childCount} branches` : 'Expand'}
                </span>
                <ChevronRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" />
              </>
            ) : node.isAiGenerated ? (
              <span className="inline-flex items-center gap-0.5 text-teal-600 dark:text-teal-400">
                <Sparkles className="h-2.5 w-2.5" />
                AI + arXiv
              </span>
            ) : (
              <span>Capstone leaf</span>
            )}
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}
