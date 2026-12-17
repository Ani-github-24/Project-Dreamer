'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import type { CSNode, NodeCategory } from '@/types/taxonomy';
import { ROOT_NODE_ID, SEED_ONTOLOGY } from '@/data/seedOntology';
import {
  computeBaseOrbitRadius,
  computeSeededOrbitalPositions,
  type OrbitalPoint,
} from '@/lib/orbitalLayout';
import { CATEGORY_THEMES } from '@/lib/categoryStyles';
import { BreadcrumbNav } from '@/components/BreadcrumbNav';
import { CategoryLegend } from '@/components/CategoryLegend';
import { CenterHubNode, SatelliteNode } from '@/components/OrbitalNode';
import { NodeFocusBar } from '@/components/NodeFocusBar';
import { BlueprintDrawer } from '@/components/BlueprintDrawer';
import { ShortlistTray } from '@/components/ShortlistTray';
import { SearchCommandBar } from '@/components/SearchCommandBar';
import { EngineSettingsModal } from '@/components/EngineSettingsModal';
import { CapstoneLockModal } from '@/components/CapstoneLockModal';
import {
  clearBrowserExpandedNodes,
  DEFAULT_BYOK_SETTINGS,
  loadBrowserExpandedNodes,
  loadByokSettings,
  loadFitRatings,
  loadLockedCapstone,
  mergeNodesById,
  saveBrowserExpandedNodes,
  saveByokSettings,
  saveFitRatings,
  saveLockedCapstone,
  type ByokSettings,
} from '@/lib/browserGraphStore';
import {
  createInitialLockedCapstone,
  type CandidateFitRating,
  type LockedCapstoneState,
} from '@/lib/capstonePlanner';
import { expandNodeInBrowser } from '@/lib/clientExpand';

const SHORTLIST_STORAGE_KEY = 'cs-dreamer-shortlist-v1';
const MAX_SHORTLIST_ITEMS = 3;

interface OrbitalCanvasProps {
  initialNodes?: CSNode[];
}

export function OrbitalCanvas({
  initialNodes = SEED_ONTOLOGY,
}: OrbitalCanvasProps) {
  const safeInitialNodes =
    initialNodes.length > 0 ? initialNodes : SEED_ONTOLOGY;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const expandingRef = useRef<string | null>(null);
  const [stageSize, setStageSize] = useState({ width: 1280, height: 760 });
  const [nodesList, setNodesList] = useState<CSNode[]>(safeInitialNodes);
  const [activeNodeId, setActiveNodeId] = useState<string>(ROOT_NODE_ID);
  const [entryOffset, setEntryOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [pinnedCategory, setPinnedCategory] = useState<NodeCategory | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<NodeCategory | null>(null);
  const [focusedSatelliteIndex, setFocusedSatelliteIndex] = useState<number | null>(null);

  // Phase 2 & 3 + Static Pages Option 1 state
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const [expandingNodeId, setExpandingNodeId] = useState<string | null>(null);
  const [expandError, setExpandError] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [hasHydratedShortlist, setHasHydratedShortlist] = useState(false);
  const [hasServerApi, setHasServerApi] = useState(false);
  const [byokSettings, setByokSettings] =
    useState<ByokSettings>(DEFAULT_BYOK_SETTINGS);
  const [lockedCapstone, setLockedCapstone] =
    useState<LockedCapstoneState | null>(null);
  const [fitRatings, setFitRatings] = useState<
    Record<string, CandidateFitRating>
  >({});
  const [isCharterOpen, setIsCharterOpen] = useState(false);

  // Reactive graph indexes built from current nodesList (seed + DB-cached AI expansions)
  const nodesById = useMemo(
    () => new Map(nodesList.map((node) => [node.id, node])),
    [nodesList]
  );

  const childrenByParentId = useMemo(() => {
    const map = new Map<string, CSNode[]>();
    for (const node of nodesList) {
      if (node.parentId) {
        const bucket = map.get(node.parentId) ?? [];
        bucket.push(node);
        map.set(node.parentId, bucket);
      }
    }
    return map;
  }, [nodesList]);

  const getLiveNode = useCallback(
    (id: string) => nodesById.get(id),
    [nodesById]
  );

  const getLiveChildren = useCallback(
    (parentId: string) => childrenByParentId.get(parentId) ?? [],
    [childrenByParentId]
  );

  const getLiveAncestors = useCallback(
    (nodeId: string): CSNode[] => {
      const trail: CSNode[] = [];
      const visited = new Set<string>();
      let cursor = nodesById.get(nodeId);

      while (cursor) {
        if (visited.has(cursor.id)) break;
        visited.add(cursor.id);
        trail.unshift(cursor);
        cursor = cursor.parentId ? nodesById.get(cursor.parentId) : undefined;
      }

      return trail;
    },
    [nodesById]
  );

  // Hydrate browser IndexedDB cache, BYOK settings, locked capstone, and fit ratings
  useEffect(() => {
    let cancelled = false;
    setByokSettings(loadByokSettings());
    setLockedCapstone(loadLockedCapstone());
    setFitRatings(loadFitRatings());

    async function hydrateGraph() {
      const browserNodes = await loadBrowserExpandedNodes();
      if (!cancelled && browserNodes.length > 0) {
        setNodesList((prev) => mergeNodesById(prev, browserNodes));
      }

      try {
        const res = await fetch('/api/nodes', { cache: 'no-store' });
        if (!res.ok) return;
        const contentType = res.headers.get('content-type') ?? '';
        if (!contentType.includes('application/json')) return;
        const data = (await res.json()) as { nodes?: CSNode[] };
        if (!cancelled && Array.isArray(data.nodes) && data.nodes.length > 0) {
          setHasServerApi(true);
          setNodesList((prev) => mergeNodesById(data.nodes!, prev));
        }
      } catch {
        // Static export mode (GitHub Pages): browser cache + OpenAlex engine active
      }
    }

    void hydrateGraph();
    return () => {
      cancelled = true;
    };
  }, []);

  // Hydrate persisted shortlist from localStorage once on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SHORTLIST_STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const validIds = parsed
            .filter((id): id is string => typeof id === 'string')
            .slice(0, MAX_SHORTLIST_ITEMS);
          setShortlistIds(validIds);
        }
      }
    } catch {
      // Ignore storage read errors
    } finally {
      setHasHydratedShortlist(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydratedShortlist) return;
    try {
      window.localStorage.setItem(
        SHORTLIST_STORAGE_KEY,
        JSON.stringify(shortlistIds)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [shortlistIds, hasHydratedShortlist]);

  const activeNode = useMemo(
    () => getLiveNode(activeNodeId) ?? getLiveNode(ROOT_NODE_ID) ?? nodesList[0],
    [activeNodeId, getLiveNode, nodesList]
  );

  const inspectedNode = useMemo(
    () => (inspectedNodeId ? getLiveNode(inspectedNodeId) ?? null : null),
    [inspectedNodeId, getLiveNode]
  );

  const inspectedAncestors = useMemo(
    () => (inspectedNode ? getLiveAncestors(inspectedNode.id) : []),
    [inspectedNode, getLiveAncestors]
  );

  const shortlistedNodes = useMemo(
    () =>
      shortlistIds
        .map((id) => getLiveNode(id))
        .filter((node): node is CSNode => Boolean(node?.capstoneBlueprint)),
    [shortlistIds, getLiveNode]
  );

  const ancestors = useMemo(
    () => getLiveAncestors(activeNode.id),
    [activeNode.id, getLiveAncestors]
  );
  const childrenNodes = useMemo(
    () => getLiveChildren(activeNode.id),
    [activeNode.id, getLiveChildren]
  );

  const effectiveHighlightCategory = hoveredCategory ?? pinnedCategory;

  const baseOrbitRadius = useMemo(
    () => computeBaseOrbitRadius(childrenNodes.length, stageSize),
    [childrenNodes.length, stageSize]
  );

  const satellitePositions = useMemo(
    () =>
      computeSeededOrbitalPositions(
        childrenNodes.map((node) => node.id),
        stageSize
      ),
    [childrenNodes, stageSize]
  );

  // Dual-mode recursive expansion: full-stack /api/expand when available (without BYOK override),
  // or pure browser OpenAlex/CrossRef + BYOK LLM + IndexedDB cache on GitHub Pages.
  const expandNodeRecursively = useCallback(
    async (nodeId: string) => {
      if (expandingRef.current === nodeId) return;

      const existingKids = getLiveChildren(nodeId);
      if (existingKids.length > 0) {
        setActiveNodeId(nodeId);
        setEntryOffset({ x: 0, y: 0 });
        return;
      }

      const targetNode = getLiveNode(nodeId);
      if (!targetNode) return;

      setExpandError(null);
      expandingRef.current = nodeId;
      setExpandingNodeId(nodeId);
      setActiveNodeId(nodeId);
      setEntryOffset({ x: 0, y: 0 });

      const mergeExpansion = (parent: CSNode, children: CSNode[]) => {
        setNodesList((prev) => mergeNodesById(prev, [parent, ...children]));
      };

      try {
        const useClientEngine =
          !hasServerApi || Boolean(byokSettings.apiKey.trim());

        if (!useClientEngine) {
          const res = await fetch('/api/expand', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nodeId }),
          });

          if (res.status !== 404 && res.status !== 405) {
            const payload = (await res.json()) as {
              error?: string;
              parent?: CSNode;
              children?: CSNode[];
            };

            if (!res.ok || !payload.parent || !payload.children) {
              throw new Error(payload.error || `Failed with HTTP ${res.status}`);
            }

            mergeExpansion(payload.parent, payload.children);
            return;
          }
        }

        const clientResult = await expandNodeInBrowser({
          targetNode,
          ancestors: getLiveAncestors(targetNode.id),
          existingIds: new Set(nodesById.keys()),
          byok: byokSettings,
        });

        mergeExpansion(clientResult.parent, clientResult.children);
      } catch (err) {
        setExpandError(
          err instanceof Error
            ? err.message
            : 'Unable to synthesize sub-components.'
        );
      } finally {
        if (expandingRef.current === nodeId) {
          expandingRef.current = null;
        }
        setExpandingNodeId((prev) => (prev === nodeId ? null : prev));
      }
    },
    [
      byokSettings,
      getLiveAncestors,
      getLiveChildren,
      getLiveNode,
      hasServerApi,
      nodesById,
    ]
  );

  const navigateToNode = useCallback(
    (nodeId: string, originPoint?: OrbitalPoint) => {
      const target = getLiveNode(nodeId);
      if (!target) {
        setExpandError(`Node "${nodeId}" is not available in the current graph.`);
        return;
      }
      setEntryOffset(
        originPoint ? { x: originPoint.x, y: originPoint.y } : { x: 0, y: 0 }
      );
      setActiveNodeId(target.id);
      setHoveredNodeId(null);
      setFocusedSatelliteIndex(null);
      setExpandError(null);

      if (target.capstoneBlueprint) {
        setInspectedNodeId(target.id);
      } else {
        setInspectedNodeId(null);
      }

      // If node is marked hasChildren: true but children aren't loaded yet, auto-expand
      if (target.hasChildren && getLiveChildren(target.id).length === 0) {
        void expandNodeRecursively(target.id);
      }
    },
    [expandNodeRecursively, getLiveChildren, getLiveNode]
  );

  const handleInspectBlueprint = useCallback(
    (nodeId: string) => {
      const target = getLiveNode(nodeId);
      if (!target?.capstoneBlueprint) return;
      setActiveNodeId(target.id);
      setEntryOffset({ x: 0, y: 0 });
      setInspectedNodeId(target.id);
    },
    [getLiveNode]
  );

  const canAscendActive = Boolean(
    activeNode.parentId && getLiveNode(activeNode.parentId)
  );

  const handleStepUp = useCallback(() => {
    if (activeNode.parentId && getLiveNode(activeNode.parentId)) {
      navigateToNode(activeNode.parentId);
    }
  }, [activeNode.parentId, getLiveNode, navigateToNode]);

  const handleResetRoot = useCallback(() => {
    navigateToNode(ROOT_NODE_ID);
  }, [navigateToNode]);

  const handleToggleBookmark = useCallback((nodeId: string) => {
    setShortlistIds((prev) => {
      if (prev.includes(nodeId)) {
        return prev.filter((id) => id !== nodeId);
      }
      if (prev.length >= MAX_SHORTLIST_ITEMS) {
        return prev;
      }
      return [...prev, nodeId];
    });
  }, []);

  const handleRemoveBookmark = useCallback((nodeId: string) => {
    setShortlistIds((prev) => prev.filter((id) => id !== nodeId));
  }, []);

  const handleClearShortlist = useCallback(() => {
    setShortlistIds([]);
  }, []);

  // Measure orbital stage container responsively
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
        return;
      }

      if (isSearchOpen) return;

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === 'Escape') {
        if (inspectedNodeId) {
          event.preventDefault();
          setInspectedNodeId(null);
          return;
        }
        if (activeNode.parentId) {
          event.preventDefault();
          handleStepUp();
        }
        return;
      }

      if (event.key === 'Backspace' && activeNode.parentId) {
        event.preventDefault();
        handleStepUp();
        return;
      }

      if (childrenNodes.length === 0) return;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        setFocusedSatelliteIndex((prev) =>
          prev === null ? 0 : (prev + 1) % childrenNodes.length
        );
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        setFocusedSatelliteIndex((prev) =>
          prev === null
            ? childrenNodes.length - 1
            : (prev - 1 + childrenNodes.length) % childrenNodes.length
        );
      } else if (event.key === 'Enter' && focusedSatelliteIndex !== null) {
        const targetNode = childrenNodes[focusedSatelliteIndex];
        const targetPoint = satellitePositions[focusedSatelliteIndex];
        if (targetNode) {
          event.preventDefault();
          navigateToNode(targetNode.id, targetPoint);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeNode.parentId,
    childrenNodes,
    focusedSatelliteIndex,
    handleStepUp,
    inspectedNodeId,
    isSearchOpen,
    navigateToNode,
    satellitePositions,
  ]);

  const keyboardFocusedNode: CSNode | undefined =
    focusedSatelliteIndex !== null ? childrenNodes[focusedSatelliteIndex] : undefined;

  const previewNode: CSNode =
    (hoveredNodeId ? getLiveNode(hoveredNodeId) : undefined) ??
    keyboardFocusedNode ??
    activeNode;

  const previewChildCount = useMemo(
    () => getLiveChildren(previewNode.id).length,
    [previewNode.id, getLiveChildren]
  );

  const handleSaveByokSettings = useCallback((next: ByokSettings) => {
    setByokSettings(next);
    saveByokSettings(next);
  }, []);

  const handleUpdateFitRating = useCallback(
    (nodeId: string, next: CandidateFitRating) => {
      setFitRatings((prev) => {
        const updated = { ...prev, [nodeId]: next };
        saveFitRatings(updated);
        return updated;
      });
    },
    []
  );

  const handleLockCapstone = useCallback(
    (nodeId: string) => {
      const target = getLiveNode(nodeId);
      if (!target) return;

      setLockedCapstone((prev) => {
        if (prev && prev.nodeId === nodeId) {
          return prev;
        }
        const created = createInitialLockedCapstone(target);
        saveLockedCapstone(created);
        return created;
      });
      setIsCharterOpen(true);
    },
    [getLiveNode]
  );

  const handleUpdateLockedCapstone = useCallback((next: LockedCapstoneState) => {
    setLockedCapstone(next);
    saveLockedCapstone(next);
  }, []);

  const handleUnlockCapstone = useCallback(() => {
    setLockedCapstone(null);
    saveLockedCapstone(null);
    setIsCharterOpen(false);
  }, []);

  const handleImportNodes = useCallback(
    async (
      imported: CSNode[],
      extras?: {
        lockedCapstone?: LockedCapstoneState | null;
        fitRatings?: Record<string, CandidateFitRating>;
      }
    ) => {
      if (imported.length > 0) {
        await saveBrowserExpandedNodes(imported);
        setNodesList((prev) => mergeNodesById(prev, imported));
      }
      if (extras?.lockedCapstone) {
        setLockedCapstone(extras.lockedCapstone);
        saveLockedCapstone(extras.lockedCapstone);
      }
      if (extras?.fitRatings) {
        setFitRatings((prev) => {
          const merged = { ...prev, ...extras.fitRatings };
          saveFitRatings(merged);
          return merged;
        });
      }
    },
    []
  );

  const handleClearBrowserCache = useCallback(async () => {
    await clearBrowserExpandedNodes();
    setNodesList(safeInitialNodes);
    setActiveNodeId(ROOT_NODE_ID);
    setInspectedNodeId(null);
    if (
      lockedCapstone &&
      !safeInitialNodes.some((n) => n.id === lockedCapstone.nodeId)
    ) {
      setLockedCapstone(null);
      saveLockedCapstone(null);
      setIsCharterOpen(false);
    }
  }, [lockedCapstone, safeInitialNodes]);

  const lockedCapstoneNode = useMemo(
    () => (lockedCapstone ? getLiveNode(lockedCapstone.nodeId) ?? null : null),
    [lockedCapstone, getLiveNode]
  );

  const lockedCapstoneAncestors = useMemo(
    () => (lockedCapstoneNode ? getLiveAncestors(lockedCapstoneNode.id) : []),
    [lockedCapstoneNode, getLiveAncestors]
  );

  const isPreviewingSatellite = previewNode.id !== activeNode.id;
  const isDrawerOpen = Boolean(inspectedNode?.capstoneBlueprint);
  const isCenterExpanding = expandingNodeId === activeNode.id;
  const aiNodeCount = useMemo(
    () => nodesList.filter((n) => n.isAiGenerated).length,
    [nodesList]
  );

  return (
    <div className="dreamer-dot-grid relative flex h-screen w-screen overflow-hidden">
      {/* Main Orbital Workspace: smoothly yields 480px on desktop when BlueprintDrawer opens */}
      <div
        className={`relative flex h-full min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out ${
          isDrawerOpen ? 'lg:pr-[480px]' : ''
        }`}
      >
        <BreadcrumbNav
          ancestors={ancestors}
          onSelectNode={(id) => navigateToNode(id)}
          onStepUp={handleStepUp}
          onResetRoot={handleResetRoot}
          rightSlot={
            <div className="flex items-center gap-1.5">
              <EngineSettingsModal
                settings={byokSettings}
                hasServerApi={hasServerApi}
                aiNodeCount={aiNodeCount}
                allNodes={nodesList}
                lockedCapstone={lockedCapstone}
                fitRatings={fitRatings}
                onSaveSettings={handleSaveByokSettings}
                onImportNodes={handleImportNodes}
                onClearBrowserCache={handleClearBrowserCache}
              />
              <SearchCommandBar
                nodes={nodesList}
                getAncestors={getLiveAncestors}
                byokSettings={byokSettings}
                isOpen={isSearchOpen}
                onOpen={() => setIsSearchOpen(true)}
                onClose={() => setIsSearchOpen(false)}
                onSelectNode={(node) => navigateToNode(node.id)}
              />
            </div>
          }
        />

        <div className="pointer-events-none relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 pt-3 sm:px-6">
          <CategoryLegend
            childrenNodes={childrenNodes}
            activeCategory={pinnedCategory}
            onSelectCategory={setPinnedCategory}
            onHoverCategory={setHoveredCategory}
          />

          <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 px-3 py-1 text-[11px] text-slate-500 shadow-2xs backdrop-blur-md xl:flex">
            <span>Click any orbiting node to drill or inspect</span>
            <span className="text-slate-300">•</span>
            <span>
              <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                ⌘K
              </kbd>{' '}
              search
            </span>
          </div>
        </div>

        {/* Dismissible expansion error banner if network/LLM call fails */}
        <AnimatePresence>
          {expandError && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="pointer-events-none absolute top-28 left-1/2 z-40 -translate-x-1/2"
            >
              <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50/95 px-4 py-1.5 text-xs font-medium text-rose-800 shadow-md backdrop-blur-md">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                <span>{expandError}</span>
                <button
                  type="button"
                  onClick={() => setExpandError(null)}
                  aria-label="Dismiss error"
                  className="rounded-full p-0.5 hover:bg-rose-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Concentric Radial Orbital Stage */}
        <main
          ref={stageRef}
          className="relative flex-1 overflow-hidden"
          aria-label="Recursive Computer Science Radial Orbital Explorer"
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox={`${-stageSize.width / 2} ${-stageSize.height / 2} ${stageSize.width} ${stageSize.height}`}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="center-cyan-emerald-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.14" />
                <stop offset="48%" stopColor="#10B981" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle
              cx={0}
              cy={0}
              r={baseOrbitRadius * 1.15}
              fill="url(#center-cyan-emerald-glow)"
            />

            <circle
              cx={0}
              cy={0}
              r={baseOrbitRadius * 0.58}
              fill="none"
              stroke="rgba(148, 163, 184, 0.22)"
              strokeWidth={1}
            />

            <circle
              cx={0}
              cy={0}
              r={baseOrbitRadius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.28)"
              strokeWidth={1}
              strokeDasharray="4 6"
            />

            <motion.circle
              cx={0}
              cy={0}
              r={baseOrbitRadius * 1.24}
              fill="none"
              stroke="rgba(148, 163, 184, 0.18)"
              strokeWidth={1}
              strokeDasharray="2 10"
              animate={{ rotate: 360 }}
              transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            />

            <AnimatePresence>
              {childrenNodes.map((child, idx) => {
                const point = satellitePositions[idx];
                if (!point) return null;

                const childTheme = CATEGORY_THEMES[child.category];
                const isHighlighted =
                  hoveredNodeId === child.id || focusedSatelliteIndex === idx;
                const isDimmed =
                  effectiveHighlightCategory !== null &&
                  child.category !== effectiveHighlightCategory;

                return (
                  <motion.line
                    key={`connector-${activeNode.id}-${child.id}`}
                    x1={0}
                    y1={0}
                    x2={point.x}
                    y2={point.y}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{
                      pathLength: 1,
                      opacity: isDimmed ? 0.18 : isHighlighted ? 0.95 : 0.72,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 26,
                      delay: idx * 0.02,
                    }}
                    stroke={
                      isHighlighted
                        ? childTheme.accentHex
                        : childTheme.connectorStroke
                    }
                    strokeWidth={isHighlighted ? 2 : 1.25}
                    strokeDasharray={child.hasChildren ? undefined : '4 4'}
                  />
                );
              })}
            </AnimatePresence>
          </svg>

          <AnimatePresence mode="wait">
            <CenterHubNode
              key={activeNode.id}
              node={activeNode}
              childCount={childrenNodes.length}
              canAscend={canAscendActive}
              isExpanding={isCenterExpanding}
              entryOffset={entryOffset}
              onAscend={handleStepUp}
              onInspectBlueprint={handleInspectBlueprint}
              onExpandNode={(id) => void expandNodeRecursively(id)}
              onHover={setHoveredNodeId}
            />
          </AnimatePresence>

          <AnimatePresence>
            {childrenNodes.map((child, idx) => {
              const point = satellitePositions[idx];
              if (!point) return null;

              const childSubCount = getLiveChildren(child.id).length;
              const isDimmed =
                effectiveHighlightCategory !== null &&
                child.category !== effectiveHighlightCategory;

              return (
                <SatelliteNode
                  key={`${activeNode.id}-${child.id}`}
                  node={child}
                  point={point}
                  childCount={childSubCount}
                  index={idx}
                  isDimmed={isDimmed}
                  isKeyboardFocused={focusedSatelliteIndex === idx}
                  onSelect={navigateToNode}
                  onHover={setHoveredNodeId}
                />
              );
            })}
          </AnimatePresence>
        </main>

        {/* Bottom HUD Row: Persistent 3-Slot Shortlist Tray + Focus Preview Bar */}
        <footer className="pointer-events-none relative z-30 flex flex-col-reverse gap-3 px-4 pb-4 sm:px-6 sm:pb-5 lg:flex-row lg:items-end lg:justify-between">
          <ShortlistTray
            shortlistedNodes={shortlistedNodes}
            lockedState={lockedCapstone}
            lockedCapstoneNode={lockedCapstoneNode}
            fitRatings={fitRatings}
            getAncestors={getLiveAncestors}
            onUpdateFitRating={handleUpdateFitRating}
            onLockCapstone={handleLockCapstone}
            onOpenLockedCharter={() => setIsCharterOpen(true)}
            onRemove={handleRemoveBookmark}
            onInspectNode={handleInspectBlueprint}
            onClearAll={handleClearShortlist}
          />

          <NodeFocusBar
            node={previewNode}
            isHoveredPreview={isPreviewingSatellite}
            childCount={previewChildCount}
            onInspectBlueprint={handleInspectBlueprint}
          />
        </footer>
      </div>

      {/* Right-Hand 480px Slide-Over Research Blueprint Drawer */}
      <BlueprintDrawer
        node={inspectedNode}
        ancestors={inspectedAncestors}
        isBookmarked={Boolean(
          inspectedNode && shortlistIds.includes(inspectedNode.id)
        )}
        isShortlistFull={shortlistIds.length >= MAX_SHORTLIST_ITEMS}
        isExpanding={Boolean(
          inspectedNode && expandingNodeId === inspectedNode.id
        )}
        isLockedCapstone={Boolean(
          inspectedNode && lockedCapstone?.nodeId === inspectedNode.id
        )}
        onClose={() => setInspectedNodeId(null)}
        onToggleBookmark={handleToggleBookmark}
        onNavigateToNode={(nodeId) => navigateToNode(nodeId)}
        onExpandNode={(nodeId) => void expandNodeRecursively(nodeId)}
        onLockCapstone={handleLockCapstone}
      />

      {/* Locked-In 2-Year Capstone Charter & 4-Semester Execution Modal */}
      <CapstoneLockModal
        isOpen={isCharterOpen}
        lockedState={lockedCapstone}
        lockedNode={lockedCapstoneNode}
        ancestors={lockedCapstoneAncestors}
        fitRating={
          lockedCapstoneNode ? fitRatings[lockedCapstoneNode.id] : undefined
        }
        onClose={() => setIsCharterOpen(false)}
        onUpdateLockedState={handleUpdateLockedCapstone}
        onUnlock={handleUnlockCapstone}
      />
    </div>
  );
}
