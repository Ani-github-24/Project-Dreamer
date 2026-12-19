'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Database,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Settings2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { CSNode } from '@/types/taxonomy';
import { CSNodeSchema } from '@/lib/schemas';
import {
  loadSearchHistory,
  saveSearchHistory,
  type ByokProvider,
  type ByokSettings,
} from '@/lib/browserGraphStore';
import {
  CandidateFitRatingSchema,
  LockedCapstoneStateSchema,
  type CandidateFitRating,
  type LockedCapstoneState,
} from '@/lib/capstonePlanner';

interface EngineSettingsModalProps {
  settings: ByokSettings;
  hasServerApi: boolean;
  aiNodeCount: number;
  allNodes: CSNode[];
  lockedCapstone: LockedCapstoneState | null;
  fitRatings: Record<string, CandidateFitRating>;
  onSaveSettings: (next: ByokSettings) => void;
  onImportNodes: (
    imported: CSNode[],
    extras?: {
      lockedCapstone?: LockedCapstoneState | null;
      fitRatings?: Record<string, CandidateFitRating>;
    }
  ) => Promise<void>;
  onClearBrowserCache: () => Promise<void>;
}

export function EngineSettingsModal({
  settings,
  hasServerApi,
  aiNodeCount,
  allNodes,
  lockedCapstone,
  fitRatings,
  onSaveSettings,
  onImportNodes,
  onClearBrowserCache,
}: EngineSettingsModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<ByokSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isOpen]);

  const hasKey = Boolean(settings.apiKey.trim());
  const modeLabel = hasKey
    ? settings.provider === 'openai' ||
      (settings.provider === 'auto' && !settings.apiKey.trim().startsWith('AIza'))
      ? 'OpenAI BYOK'
      : 'Gemini BYOK'
    : hasServerApi
      ? 'Full-Stack API'
      : 'OpenAlex Mode';

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveSettings(draft);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const handleExportJson = () => {
    const aiNodes = allNodes.filter((n) => n.isAiGenerated || n.hasChildren);
    const searchHistory = loadSearchHistory();
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        nodes: aiNodes,
        lockedCapstone,
        fitRatings,
        searchHistory,
      },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project-dreamer-graph.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as
        | {
            nodes?: unknown;
            lockedCapstone?: unknown;
            fitRatings?: unknown;
            searchHistory?: unknown;
          }
        | unknown[];
      const rawList = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.nodes)
          ? parsed.nodes
          : [];

      const validNodes: CSNode[] = [];
      for (const item of rawList) {
        const res = CSNodeSchema.safeParse(item);
        if (res.success) validNodes.push(res.data);
      }

      let importedLock: LockedCapstoneState | null | undefined;
      let importedRatings: Record<string, CandidateFitRating> | undefined;
      let importedSearchHistory: string[] | undefined;

      if (!Array.isArray(parsed) && parsed && typeof parsed === 'object') {
        if (parsed.lockedCapstone) {
          const lockCheck = LockedCapstoneStateSchema.safeParse(
            parsed.lockedCapstone
          );
          if (lockCheck.success) importedLock = lockCheck.data;
        }
        if (parsed.fitRatings && typeof parsed.fitRatings === 'object') {
          const ratingsMap: Record<string, CandidateFitRating> = {};
          for (const [k, v] of Object.entries(
            parsed.fitRatings as Record<string, unknown>
          )) {
            const ratingCheck = CandidateFitRatingSchema.safeParse(v);
            if (ratingCheck.success) ratingsMap[k] = ratingCheck.data;
          }
          if (Object.keys(ratingsMap).length > 0) importedRatings = ratingsMap;
        }
        if (Array.isArray(parsed.searchHistory)) {
          const cleaned = parsed.searchHistory
            .filter((q): q is string => typeof q === 'string')
            .map((q) => q.trim())
            .filter(Boolean)
            .slice(0, 6);
          if (cleaned.length > 0) {
            importedSearchHistory = cleaned;
            saveSearchHistory(cleaned);
          }
        }
      }

      if (
        validNodes.length === 0 &&
        !importedLock &&
        !importedRatings &&
        !importedSearchHistory
      ) {
        setImportMessage('No valid CSNode or capstone records found in JSON.');
        return;
      }

      await onImportNodes(validNodes, {
        lockedCapstone: importedLock,
        fitRatings: importedRatings,
      });
      setImportMessage(
        `Imported ${validNodes.length} nodes${importedLock ? ' + locked capstone' : ''}${importedSearchHistory ? ` + ${importedSearchHistory.length} search queries` : ''} into browser cache.`
      );
    } catch {
      setImportMessage('Invalid JSON file.');
    } finally {
      event.target.value = '';
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        title="Configure BYOK LLM key & browser graph cache"
        className="flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-600 shadow-xs backdrop-blur-md transition hover:border-slate-300 hover:bg-white hover:text-slate-950 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <Settings2 className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
        <span className="hidden md:inline">{modeLabel}</span>
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            hasKey ? 'bg-emerald-500' : hasServerApi ? 'bg-blue-500' : 'bg-amber-500'
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            onWheel={(e) => e.stopPropagation()}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4 backdrop-blur-xs dark:bg-black/65"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Research Engine and BYOK Settings"
              className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              {/* Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950">
                    <KeyRound className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Expansion Engine &amp; Browser Cache
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Works 100% static on GitHub Pages via OpenAlex + optional BYOK LLM
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close settings"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-6">
                {/* Active Mode Banner */}
                <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-3.5 text-xs text-slate-600 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-300">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      Active Synthesis Mode: {modeLabel}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700">
                      {aiNodeCount} expanded nodes
                    </span>
                  </div>
                  <p className="leading-relaxed">
                    {hasKey
                      ? 'Your API key is stored only in browser localStorage and sent directly to the chosen LLM provider with OpenAlex/CrossRef literature grounding.'
                      : hasServerApi
                        ? 'Using local Next.js /api/expand + SQLite cache. You can still set a BYOK key below to override client-side.'
                        : 'Running in zero-key GitHub Pages mode: OpenAlex + CrossRef fetch real papers over CORS and IndexedDB persists expanded trees in your browser.'}
                  </p>
                </div>

                {/* BYOK Form */}
                <form onSubmit={handleSave} className="space-y-3.5">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                      LLM Provider (BYOK — Browser Only)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'auto', label: 'Auto-Detect' },
                          { id: 'gemini', label: 'Google Gemini' },
                          { id: 'openai', label: 'OpenAI / Compat' },
                        ] as { id: ByokProvider; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({ ...prev, provider: opt.id }))
                          }
                          className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                            draft.provider === opt.id
                              ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="byok-api-key"
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      API Key (optional)
                    </label>
                    <div className="relative">
                      <input
                        id="byok-api-key"
                        type={showKey ? 'text' : 'password'}
                        value={draft.apiKey}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, apiKey: e.target.value }))
                        }
                        placeholder="AIza... (Gemini) or sk-... (OpenAI)"
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-10 pl-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((prev) => !prev)}
                        aria-label={showKey ? 'Hide key' : 'Show key'}
                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        {showKey ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="byok-model"
                        className="mb-1 block text-xs font-medium text-slate-700"
                      >
                        Model Override (optional)
                      </label>
                      <input
                        id="byok-model"
                        type="text"
                        value={draft.model}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, model: e.target.value }))
                        }
                        placeholder="gemini-2.5-flash / gpt-4o-mini"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="byok-base-url"
                        className="mb-1 block text-xs font-medium text-slate-700"
                      >
                        OpenAI Base URL (optional)
                      </label>
                      <input
                        id="byok-base-url"
                        type="text"
                        value={draft.baseUrl}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, baseUrl: e.target.value }))
                        }
                        placeholder="https://api.openai.com/v1"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    {draft.apiKey && (
                      <button
                        type="button"
                        onClick={() => {
                          const cleared = { ...draft, apiKey: '' };
                          setDraft(cleared);
                          onSaveSettings(cleared);
                        }}
                        className="rounded-xl px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      >
                        Clear Key
                      </button>
                    )}

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                    >
                      {savedToast ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-300" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <span>Save Engine Settings</span>
                      )}
                    </button>
                  </div>
                </form>

                {/* Browser Graph Persistence Controls */}
                <div className="border-t border-slate-200/80 pt-4">
                  <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                    <Database className="h-3.5 w-3.5 text-slate-400" />
                    <span>IndexedDB Graph Backup</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportJson}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5 text-slate-500" />
                      <span>Export Graph (.json)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Upload className="h-3.5 w-3.5 text-slate-500" />
                      <span>Import Graph (.json)</span>
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json"
                      onChange={(e) => void handleImportFile(e)}
                      className="hidden"
                    />

                    {aiNodeCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void onClearBrowserCache()}
                        className="ml-auto inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Clear Local</span>
                      </button>
                    )}
                  </div>

                  {importMessage && (
                    <p className="mt-2 text-[11px] font-medium text-emerald-700">
                      {importMessage}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
