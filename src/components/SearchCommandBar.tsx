'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Clock,
  CornerDownLeft,
  Loader2,
  Search,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import type { CSNode, NodeCategory } from '@/types/taxonomy';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import {
  buildSemanticIndex,
  rerankSemanticResultsWithByok,
  searchNodesSemantic,
  type SemanticSearchResult,
} from '@/lib/semanticSearch';
import {
  loadSearchHistory,
  saveSearchHistory,
  type ByokSettings,
} from '@/lib/browserGraphStore';

interface SearchCommandBarProps {
  nodes: CSNode[];
  getAncestors: (nodeId: string) => CSNode[];
  byokSettings?: ByokSettings;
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

const CROSS_DOMAIN_PROMPTS = [
  'compilers + biology',
  'eBPF + satellite networking',
  'memory disaggregation + ML',
  'formal verification + kernel',
];

export function SearchCommandBar({
  nodes,
  getAncestors,
  byokSettings,
  isOpen,
  onOpen,
  onClose,
  onSelectNode,
}: SearchCommandBarProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState<'semantic' | 'exact'>('semantic');
  const [categoryFilter, setCategoryFilter] = useState<NodeCategory | 'all'>('all');
  const [capstonesOnly, setCapstonesOnly] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [rerankedResults, setRerankedResults] = useState<SemanticSearchResult[] | null>(
    null
  );
  const [isReranking, setIsReranking] = useState(false);

  useEffect(() => {
    setSearchHistory(loadSearchHistory());
  }, []);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setRerankedResults(null);
      const timer = setTimeout(() => inputRef.current?.focus(), 25);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const semanticIndex = useMemo(
    () => buildSemanticIndex(nodes, getAncestors),
    [nodes, getAncestors]
  );

  const localResults = useMemo((): SemanticSearchResult[] => {
    const q = query.trim();
    if (searchMode === 'semantic') {
      return searchNodesSemantic(semanticIndex, q, {
        categoryFilter,
        capstonesOnly,
        limit: 20,
      });
    }

    const lower = q.toLowerCase();
    return semanticIndex.docs
      .filter((doc) => {
        if (categoryFilter !== 'all' && doc.node.category !== categoryFilter) {
          return false;
        }
        if (capstonesOnly && !doc.node.capstoneBlueprint) {
          return false;
        }
        if (!lower) return true;
        return doc.rawSearchableLower.includes(lower);
      })
      .slice(0, 20)
      .map((doc) => ({
        node: doc.node,
        similarityPct: lower
          ? doc.node.label.toLowerCase().includes(lower)
            ? 98
            : 82
          : 100,
        matchedConcepts: lower ? [lower] : [],
        ancestors: doc.ancestors,
        matchKind: 'exact',
      }));
  }, [semanticIndex, query, searchMode, categoryFilter, capstonesOnly]);

  const results = rerankedResults ?? localResults;

  const safeActiveIndex =
    results.length > 0 ? Math.min(activeIndex, results.length - 1) : 0;

  const recordSearchAndJump = (node: CSNode) => {
    const trimmed = query.trim();
    if (trimmed.length >= 2) {
      const nextHistory = [
        trimmed,
        ...searchHistory.filter((h) => h.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 6);
      setSearchHistory(nextHistory);
      saveSearchHistory(nextHistory);
    }
    onSelectNode(node);
    onClose();
  };

  const handleByokRerank = async () => {
    if (!byokSettings?.apiKey.trim() || !query.trim() || localResults.length <= 1) {
      return;
    }
    setIsReranking(true);
    try {
      const updated = await rerankSemanticResultsWithByok(
        query.trim(),
        localResults,
        byokSettings
      );
      setRerankedResults(updated);
      setActiveIndex(0);
    } finally {
      setIsReranking(false);
    }
  };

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
        recordSearchAndJump(chosen.node);
      }
    }
  };

  const hasByokKey = Boolean(byokSettings?.apiKey.trim());

  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        aria-label="Semantic search and filter ontology nodes"
        className="flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-xs backdrop-blur-md transition hover:border-slate-300 hover:bg-white hover:text-slate-950 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <Search className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
        <span className="hidden sm:inline">Semantic Search</span>
        <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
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
            className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/35 px-4 pt-[8vh] backdrop-blur-xs dark:bg-black/65"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Semantic cross-domain search"
              className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              {/* Input Row */}
              <div className="flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-slate-800">
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setRerankedResults(null);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder='Try cross-domain queries like "compilers + biology" or "eBPF + satellite"...'
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setRerankedResults(null);
                      setActiveIndex(0);
                    }}
                    className="rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Controls: Mode Toggle, Domain Filter, Capstones Toggle, Optional AI Rerank */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/75 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="mr-1 inline-flex rounded-full border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode('semantic');
                        setRerankedResults(null);
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        searchMode === 'semantic'
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      Semantic
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchMode('exact');
                        setRerankedResults(null);
                      }}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        searchMode === 'exact'
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                          : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      Exact
                    </button>
                  </div>

                  {FILTER_OPTIONS.map((opt) => {
                    const active = categoryFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setCategoryFilter(opt.value);
                          setRerankedResults(null);
                          setActiveIndex(0);
                        }}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                          active
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                            : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  {hasByokKey && query.trim().length > 0 && localResults.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void handleByokRerank()}
                      disabled={isReranking}
                      className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-violet-700 transition hover:bg-violet-100 disabled:opacity-60 dark:border-violet-700 dark:bg-violet-950/70 dark:text-violet-300"
                    >
                      {isReranking ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Wand2 className="h-3 w-3" />
                      )}
                      <span>AI Rerank</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setCapstonesOnly((prev) => !prev);
                      setRerankedResults(null);
                      setActiveIndex(0);
                    }}
                    aria-pressed={capstonesOnly}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      capstonesOnly
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Capstones</span>
                  </button>
                </div>
              </div>

              {/* Suggested Cross-Domain Queries & Recent History when query is empty */}
              {!query.trim() && (
                <div className="space-y-2 border-b border-slate-100 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Cross-Domain Probes:
                    </span>
                    {CROSS_DOMAIN_PROMPTS.map((sample) => (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => {
                          setSearchMode('semantic');
                          setQuery(sample);
                          setRerankedResults(null);
                          setActiveIndex(0);
                        }}
                        className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-700 dark:hover:text-white"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>

                  {searchHistory.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        <Clock className="h-2.5 w-2.5" />
                        Recent:
                      </span>
                      {searchHistory.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setQuery(item);
                            setRerankedResults(null);
                            setActiveIndex(0);
                          }}
                          className="rounded-full bg-blue-50/70 px-2 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Results List */}
              <div className="max-h-[48vh] overflow-y-auto p-2">
                {results.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500">
                    No matching domains or semantic bridges found. Try broader terms or switch to Semantic mode.
                  </div>
                ) : (
                  <ul className="space-y-1">
                    {results.map((item, idx) => {
                      const { node, similarityPct, matchedConcepts, ancestors } = item;
                      const theme = CATEGORY_THEMES[node.category];
                      const path = ancestors.map((n) => n.label).join(' › ');
                      const isActive = idx === safeActiveIndex;

                      return (
                        <li key={node.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveIndex(idx)}
                            onClick={() => recordSearchAndJump(node)}
                            className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition ${
                              isActive
                                ? 'bg-slate-100/90 dark:bg-slate-800/90'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/55'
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
                                <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                                  {node.label}
                                </span>
                                {node.capstoneBlueprint && (
                                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-950/75 dark:text-emerald-300 dark:ring-emerald-700/70">
                                    Blueprint
                                  </span>
                                )}
                                {node.isAiGenerated && (
                                  <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700 ring-1 ring-cyan-200/80 dark:bg-cyan-950/75 dark:text-cyan-300 dark:ring-cyan-700/70">
                                    AI + Lit
                                  </span>
                                )}
                              </div>

                              <p className="mt-0.5 truncate text-[11px] text-slate-400 dark:text-slate-500">
                                {path}
                              </p>

                              {matchedConcepts.length > 0 && query.trim() && (
                                <div className="mt-1 flex flex-wrap items-center gap-1">
                                  {matchedConcepts.map((term) => (
                                    <span
                                      key={term}
                                      className="rounded bg-slate-200/60 px-1.5 py-0.5 font-mono text-[9px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                    >
                                      {term}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              {query.trim() && (
                                <span
                                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                    similarityPct >= 75
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                      : similarityPct >= 50
                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                  }`}
                                >
                                  {similarityPct}% match
                                </span>
                              )}

                              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                                <span>Jump to Orbit</span>
                                {isActive ? (
                                  <CornerDownLeft className="h-2.5 w-2.5 text-slate-500 dark:text-slate-400" />
                                ) : (
                                  <ArrowUpRight className="h-2.5 w-2.5 text-slate-400" />
                                )}
                              </span>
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
