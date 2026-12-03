'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CornerDownLeft, Search, Sparkles, X } from 'lucide-react';
import type { CSNode, NodeCategory } from '@/types/taxonomy';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';

interface SearchCommandBarProps {
  nodes: CSNode[];
  getAncestors: (nodeId: string) => CSNode[];
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSelectNode: (node: CSNode) => void;
}

const FILTER_OPTIONS: { value: NodeCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Domains' },
  { value: 'mainstream', label: 'Mainstream' },
  { value: 'frontier', label: 'Frontier' },
  { value: 'hardware-codesign', label: 'HW Co-Design' },
];

export function SearchCommandBar({
  nodes,
  getAncestors,
  isOpen,
  onOpen,
  onClose,
  onSelectNode,
}: SearchCommandBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<NodeCategory | 'all'>('all');
  const [capstonesOnly, setCapstonesOnly] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 25);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    return nodes
      .filter((node) => {
        if (categoryFilter !== 'all' && node.category !== categoryFilter) {
          return false;
        }
        if (capstonesOnly && !node.capstoneBlueprint) {
          return false;
        }
        if (!q) return true;

        const haystack = [
          node.label,
          node.summary,
          node.capstoneBlueprint?.title ?? '',
          ...(node.capstoneBlueprint?.techStack ?? []),
          ...(node.papers?.map((p) => `${p.title} ${p.arxivId}`) ?? []),
        ]
          .join(' ')
          .toLowerCase();

        return haystack.includes(q);
      })
      .slice(0, 22);
  }, [nodes, query, categoryFilter, capstonesOnly]);

  const safeActiveIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (results.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = results[safeActiveIndex];
      if (chosen) {
        onSelectNode(chosen);
        onClose();
      }
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label="Search and filter ontology nodes"
        className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-xs backdrop-blur-md transition hover:border-slate-300 hover:bg-white hover:text-slate-950"
      >
        <Search className="h-3.5 w-3.5 text-slate-500" />
        <span className="hidden sm:inline">Search &amp; Filter</span>
        <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
          ⌘K
        </kbd>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/30 px-4 pt-[10vh] backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Search ontology nodes"
              className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Jump to domain, AI-expanded node, tech stack, or arXiv ID..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {FILTER_OPTIONS.map((opt) => {
                    const active = categoryFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setCategoryFilter(opt.value);
                          setActiveIndex(0);
                        }}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          active
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCapstonesOnly((prev) => !prev);
                    setActiveIndex(0);
                  }}
                  aria-pressed={capstonesOnly}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    capstonesOnly
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Capstones Only</span>
                </button>
              </div>

              <div className="max-h-[52vh] overflow-y-auto p-2">
                {results.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500">
                    No matching domains or research blueprints found.
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {results.map((node, idx) => {
                      const theme = CATEGORY_THEMES[node.category];
                      const path = getAncestors(node.id)
                        .map((n) => n.label)
                        .join(' › ');
                      const isActive = idx === safeActiveIndex;

                      return (
                        <li key={node.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => {
                              onSelectNode(node);
                              onClose();
                            }}
                            className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition ${
                              isActive ? 'bg-slate-100/90' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  style={{
                                    background: theme.dotBackground,
                                    boxShadow: theme.dotGlow,
                                  }}
                                  className="h-2 w-2 shrink-0 rounded-full"
                                />
                                <span className="truncate text-xs font-semibold text-slate-900">
                                  {node.label}
                                </span>
                                {node.capstoneBlueprint && (
                                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                                    Blueprint
                                  </span>
                                )}
                                {node.isAiGenerated && (
                                  <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700 ring-1 ring-cyan-200/80">
                                    AI + arXiv
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 truncate text-[11px] text-slate-400">
                                {path}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <span className="font-mono text-[10px] text-slate-400">
                                D{node.depth}
                              </span>
                              {isActive && (
                                <CornerDownLeft className="h-3.5 w-3.5 text-slate-500" />
                              )}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
