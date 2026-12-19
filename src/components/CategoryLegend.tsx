'use client';

import type { CSNode, NodeCategory } from '@/types/taxonomy';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';

interface CategoryLegendProps {
  childrenNodes: CSNode[];
  activeCategory: NodeCategory | null;
  onSelectCategory: (category: NodeCategory | null) => void;
  onHoverCategory: (category: NodeCategory | null) => void;
}

const ORDERED_CATEGORIES: NodeCategory[] = [
  'mainstream',
  'frontier',
  'hardware-codesign',
];

export function CategoryLegend({
  childrenNodes,
  activeCategory,
  onSelectCategory,
  onHoverCategory,
}: CategoryLegendProps) {
  return (
    <div
      className="pointer-events-auto inline-flex flex-wrap items-center gap-1 rounded-full border border-slate-200/90 bg-white/80 p-1 shadow-sm backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/85"
      role="group"
      aria-label="Category color legend"
    >
      {ORDERED_CATEGORIES.map((category) => {
        const theme = CATEGORY_THEMES[category];
        const count = childrenNodes.filter((n) => n.category === category).length;
        const isPinned = activeCategory === category;

        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(isPinned ? null : category)}
            onMouseEnter={() => onHoverCategory(category)}
            onMouseLeave={() => onHoverCategory(null)}
            title={`${theme.label} — click to pin spotlight`}
            aria-pressed={isPinned}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              isPinned
                ? 'bg-slate-900 text-white shadow-xs dark:bg-slate-100 dark:text-slate-950'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            <span
              style={{
                background: theme.dotBackground,
                boxShadow: theme.dotGlow,
              }}
              className="h-2 w-2 shrink-0 rounded-full"
            />
            <span>{theme.shortLabel}</span>
            {childrenNodes.length > 0 && (
              <span
                className={`font-mono text-[10px] ${
                  isPinned ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
