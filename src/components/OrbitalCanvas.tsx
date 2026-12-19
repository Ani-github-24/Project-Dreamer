'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  LocateFixed,
  Maximize2,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import type { CSNode, NodeCategory } from '@/types/taxonomy';
import { ROOT_NODE_ID, SEED_ONTOLOGY } from '@/data/seedOntology';
import {
  getClusterForDomain,
  type DomainClusterId,
} from '@/data/domainClusters';
import {
  computeBaseOrbitRadius,
  computeClusterFocusViewport,
  computeFitZoom,
  computeOrbitalLayout,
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
const THEME_STORAGE_KEY = 'project-dreamer-theme-v1';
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
  const hasUserAdjustedViewportRef = useRef(false);
  const suppressClickUntilRef = useRef(0);
  const [stageSize, setStageSize] = useState({ width: 1280, height: 760 });
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [isPanning, setIsPanning] = useState(false);
  const [nodesList, setNodesList] = useState<CSNode[]>(safeInitialNodes);
  const [activeNodeId, setActiveNodeId] = useState<string>(ROOT_NODE_ID);
  const [entryOffset, setEntryOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [pinnedCategory, setPinnedCategory] = useState<NodeCategory | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<NodeCategory | null>(null);
  const [activeClusterId, setActiveClusterId] = useState<DomainClusterId | null>(null);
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
  const [isDark, setIsDark] = useState(false);

  // Sync dark mode state with initial <html> class set by anti-flash script
  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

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

  const orbitalLayout = useMemo(
    () =>
      computeOrbitalLayout(
        childrenNodes.map((node) => node.id),
        stageSize,
        activeNode.id === ROOT_NODE_ID ? getClusterForDomain : undefined
      ),
    [activeNode.id, childrenNodes, stageSize]
  );

  const satellitePositions = orbitalLayout.points;
  const fitZoom = useMemo(
    () => computeFitZoom(orbitalLayout.maxRadius, stageSize),
    [orbitalLayout.maxRadius, stageSize]
  );
  const worldExtent = Math.max(1200, Math.ceil(orbitalLayout.maxRadius + 320));

  // Auto-fit large multi-ring constellations until user manually zooms/pans on the active node
  useEffect(() => {
    if (hasUserAdjustedViewportRef.current) return;
    setPan({ x: 0, y: 0 });
    setZoom(childrenNodes.length > 9 ? fitZoom : 1);
  }, [activeNode.id, childrenNodes.length, fitZoom]);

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
      if (Date.now() < suppressClickUntilRef.current) return;
      const target = getLiveNode(nodeId);
      if (!target) {
        setExpandError(`Node "${nodeId}" is not available in the current graph.`);
        return;
      }
      hasUserAdjustedViewportRef.current = false;
      setActiveClusterId(null);
      setPan({ x: 0, y: 0 });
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
        if (activeClusterId) {
          event.preventDefault();
          hasUserAdjustedViewportRef.current = false;
          setActiveClusterId(null);
          setPan({ x: 0, y: 0 });
          setZoom(childrenNodes.length > 9 ? fitZoom : 1);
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
    activeClusterId,
    activeNode.parentId,
    childrenNodes,
    fitZoom,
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

  const handleZoomBy = useCallback((delta: number) => {
    hasUserAdjustedViewportRef.current = true;
    setZoom((prev) => Math.max(0.28, Math.min(1.85, Number((prev + delta).toFixed(2)))));
  }, []);

  const handleFitMap = useCallback(() => {
    hasUserAdjustedViewportRef.current = false;
    setActiveClusterId(null);
    setPan({ x: 0, y: 0 });
    setZoom(childrenNodes.length > 9 ? fitZoom : 1);
  }, [childrenNodes.length, fitZoom]);

  const handleSelectCluster = useCallback(
    (clusterId: DomainClusterId | null) => {
      if (Date.now() < suppressClickUntilRef.current) return;
      if (!clusterId || activeClusterId === clusterId) {
        hasUserAdjustedViewportRef.current = false;
        setActiveClusterId(null);
        setPan({ x: 0, y: 0 });
        setZoom(childrenNodes.length > 9 ? fitZoom : 1);
        return;
      }

      const targetCloud = orbitalLayout.clusterClouds.find(
        (c) => c.cluster.id === clusterId
      );
      if (!targetCloud) return;

      hasUserAdjustedViewportRef.current = true;
      setActiveClusterId(clusterId);
      const viewport = computeClusterFocusViewport(targetCloud, stageSize);
      setZoom(viewport.zoom);
      setPan(viewport.pan);
    },
    [
      activeClusterId,
      childrenNodes.length,
      fitZoom,
      orbitalLayout.clusterClouds,
      stageSize,
    ]
  );

  const handleRecenterMap = useCallback(() => {
    hasUserAdjustedViewportRef.current = true;
    setPan({ x: 0, y: 0 });
  }, []);

  const handleStageWheel = useCallback(
    (event: React.WheelEvent<HTMLElement>) => {
      const el = stageRef.current;
      if (!el) return;
      event.preventDefault();
      hasUserAdjustedViewportRef.current = true;

      const rect = el.getBoundingClientRect();
      const pointerX = event.clientX - (rect.left + rect.width / 2);
      const pointerY = event.clientY - (rect.top + rect.height / 2);
      const scaleFactor = event.deltaY < 0 ? 1.1 : 0.9;

      setZoom((prevZoom) => {
        const nextZoom = Math.max(
          0.28,
          Math.min(1.85, Number((prevZoom * scaleFactor).toFixed(3)))
        );
        if (nextZoom === prevZoom) return prevZoom;

        setPan((prevPan) => {
          const worldX = (pointerX - prevPan.x) / prevZoom;
          const worldY = (pointerY - prevPan.y) / prevZoom;
          return {
            x: pointerX - worldX * nextZoom,
            y: pointerY - worldY * nextZoom,
          };
        });
        return nextZoom;
      });
    },
    []
  );

  const handleStagePointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      const startX = event.clientX;
      const startY = event.clientY;
      const originPanX = pan.x;
      const originPanY = pan.y;
      let moved = false;

      const onPointerMove = (moveEvent: PointerEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 5) {
          moved = true;
          hasUserAdjustedViewportRef.current = true;
          setIsPanning(true);
        }
        if (moved) {
          setPan({ x: originPanX + dx, y: originPanY + dy });
        }
      };

      const onPointerUp = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        if (moved) {
          suppressClickUntilRef.current = Date.now() + 90;
        }
        setIsPanning(false);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    },
    [pan.x, pan.y]
  );

  return (
    <div
      style={{ backgroundPosition: `${pan.x}px ${pan.y}px` }}
      className="dreamer-dot-grid relative flex h-screen w-screen overflow-hidden"
    >
      {/* Main Orbital Workspace: smoothly yields 480px on desktop when BlueprintDrawer opens */}
      <div
        className={`relative flex h-full min-w-0 flex-1 flex-col transition-[padding] duration-300 ease-out ${
          isDrawerOpen ? 'lg:pr-[480px]' : ''
        }`}
      >
        <BreadcrumbNav
          ancestors={ancestors}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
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

        <div className="pointer-events-none relative z-20 flex flex-col gap-2 px-4 pt-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CategoryLegend
              childrenNodes={childrenNodes}
              activeCategory={pinnedCategory}
              onSelectCategory={setPinnedCategory}
              onHoverCategory={setHoveredCategory}
            />

            <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 px-3 py-1 text-[11px] text-slate-500 shadow-2xs backdrop-blur-md xl:flex dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {childrenNodes.length} {activeNode.id === ROOT_NODE_ID ? 'domains' : 'nodes'}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span>
                {orbitalLayout.clusterClouds.length > 0
                  ? 'Click any colored cloud to zoom in'
                  : 'Drag to pan · Scroll to zoom'}
              </span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span>
                <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  ⌘K
                </kbd>{' '}
                search
              </span>
            </div>
          </div>

          {/* Interactive Cluster Cloud Filter Bar (shown on 57-domain root galaxy) */}
          {orbitalLayout.clusterClouds.length > 0 && (
            <div className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectCluster(null)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-2xs backdrop-blur-md transition ${
                  activeClusterId === null
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                    : 'border-slate-200/90 bg-white/85 text-slate-600 hover:bg-white hover:text-slate-950 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <span>All Clouds</span>
                <span
                  className={`font-mono text-[10px] ${
                    activeClusterId === null
                      ? 'text-slate-300 dark:text-slate-600'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {childrenNodes.length}
                </span>
              </button>

              {orbitalLayout.clusterClouds.map((cloud) => {
                const isSelected = activeClusterId === cloud.cluster.id;
                return (
                  <button
                    key={cloud.cluster.id}
                    type="button"
                    onClick={() => handleSelectCluster(cloud.cluster.id)}
                    style={
                      isSelected
                        ? {
                            borderColor: cloud.cluster.accentHex,
                            backgroundColor: cloud.cluster.accentHex,
                            color: '#ffffff',
                          }
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-2xs backdrop-blur-md transition ${
                      isSelected
                        ? 'shadow-sm'
                        : 'border-slate-200/90 bg-white/85 text-slate-700 hover:border-slate-300 hover:bg-white hover:text-slate-950 dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <span
                      style={{
                        backgroundColor: isSelected
                          ? '#ffffff'
                          : cloud.cluster.accentHex,
                      }}
                      className="h-2 w-2 shrink-0 rounded-full"
                    />
                    <span>{cloud.cluster.shortLabel}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        isSelected ? 'text-white/80' : 'text-slate-400'
                      }`}
                    >
                      {cloud.nodeIds.length}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Floating Map Pan & Zoom Controls */}
        <div className="pointer-events-none absolute bottom-24 right-4 z-30 sm:right-6">
          <div className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-slate-200/90 bg-white/85 p-1 text-slate-600 shadow-sm backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-300">
            <button
              type="button"
              onClick={() => handleZoomBy(-0.15)}
              title="Zoom out"
              aria-label="Zoom out"
              className="rounded-full p-1.5 transition hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                hasUserAdjustedViewportRef.current = true;
                setPan({ x: 0, y: 0 });
                setZoom((prev) => (Math.abs(prev - 1) < 0.04 ? fitZoom : 1));
              }}
              title="Toggle 100% / Fit zoom"
              className="min-w-[44px] rounded-full px-1.5 py-1 font-mono text-[10px] font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => handleZoomBy(0.15)}
              title="Zoom in"
              aria-label="Zoom in"
              className="rounded-full p-1.5 transition hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <div className="mx-0.5 h-3.5 w-px bg-slate-200 dark:bg-slate-700" />
            <button
              type="button"
              onClick={handleFitMap}
              title="Fit all orbital rings in view"
              aria-label="Fit map"
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold transition hover:bg-slate-100 hover:text-slate-950 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Maximize2 className="h-3 w-3" />
              <span className="hidden sm:inline">Fit</span>
            </button>
            {(Math.abs(pan.x) > 8 || Math.abs(pan.y) > 8) && (
              <button
                type="button"
                onClick={handleRecenterMap}
                title="Recenter on hub node"
                aria-label="Recenter map"
                className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-950 dark:hover:bg-white"
              >
                <LocateFixed className="h-3 w-3" />
              </button>
            )}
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

        {/* Main Concentric Radial Orbital Stage (pannable & zoomable world space) */}
        <main
          ref={stageRef}
          onWheel={handleStageWheel}
          onPointerDown={handleStagePointerDown}
          className={`relative flex-1 touch-none select-none overflow-hidden ${
            isPanning ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          aria-label="Recursive Computer Science Radial Orbital Explorer"
        >
          <div
            style={{
              left: '50%',
              top: '50%',
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: '0 0',
              transition: isPanning
                ? 'none'
                : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="pointer-events-none absolute h-0 w-0"
          >
            {/* Colored Thematic Nebula Clouds behind nodes & connectors */}
            {orbitalLayout.clusterClouds.map((cloud) => {
              const isCloudDimmed =
                activeClusterId !== null && activeClusterId !== cloud.cluster.id;
              const isCloudSelected = activeClusterId === cloud.cluster.id;
              const labelScale = isCloudSelected
                ? 1
                : Math.min(2.15, Math.max(1, 0.7 / Math.max(zoom, 0.28)));

              return (
                <div key={`cloud-${cloud.cluster.id}`}>
                  {/* Soft Radial Nebula Cloud Backdrop */}
                  <button
                    type="button"
                    onClick={() => handleSelectCluster(cloud.cluster.id)}
                    aria-label={`Focus ${cloud.cluster.label} cluster (${cloud.nodeIds.length} domains)`}
                    style={{
                      left: cloud.cx,
                      top: cloud.cy,
                      width: cloud.cloudRadius * 2,
                      height: cloud.cloudRadius * 2,
                      transform: 'translate(-50%, -50%)',
                      background: `radial-gradient(circle at 48% 46%, ${cloud.cluster.cloudTintCore} 0%, ${cloud.cluster.cloudTintMid} 56%, rgba(255,255,255,0) 76%)`,
                      borderColor: isCloudSelected
                        ? cloud.cluster.accentHex
                        : cloud.cluster.cloudBorder,
                      opacity: isCloudDimmed ? 0.22 : 1,
                    }}
                    className="pointer-events-auto absolute rounded-full border border-dashed transition-opacity duration-300 hover:brightness-95"
                  />

                  {/* Clickable Outer Cluster Title Banner */}
                  <button
                    type="button"
                    onClick={() => handleSelectCluster(cloud.cluster.id)}
                    style={{
                      left: cloud.labelX,
                      top: cloud.labelY,
                      transform: `translate(-50%, -50%) scale(${labelScale})`,
                      opacity: isCloudDimmed ? 0.3 : 1,
                    }}
                    className={`pointer-events-auto absolute z-15 inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-md backdrop-blur-md transition duration-200 hover:scale-105 ${cloud.cluster.badgeClass}`}
                  >
                    <span
                      style={{ backgroundColor: cloud.cluster.accentHex }}
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                    />
                    <span>{cloud.cluster.label}</span>
                    <span className="rounded-full bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                      {cloud.nodeIds.length}
                    </span>
                  </button>
                </div>
              );
            })}

            <svg
              width={worldExtent * 2}
              height={worldExtent * 2}
              style={{
                left: -worldExtent,
                top: -worldExtent,
              }}
              className="pointer-events-none absolute overflow-visible"
              viewBox={`${-worldExtent} ${-worldExtent} ${worldExtent * 2} ${worldExtent * 2}`}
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
                r={Math.max(baseOrbitRadius * 1.15, orbitalLayout.maxRadius * 1.12)}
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

              {orbitalLayout.ringRadii.map((ringR, rIdx) => (
                <circle
                  key={`ring-track-${rIdx}`}
                  cx={0}
                  cy={0}
                  r={ringR}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.28)"
                  strokeWidth={1.1}
                  strokeDasharray="4 6"
                />
              ))}

              <motion.circle
                cx={0}
                cy={0}
                r={Math.max(baseOrbitRadius * 1.24, orbitalLayout.maxRadius + 95)}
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
                  const clusterMeta =
                    orbitalLayout.clusterClouds.length > 0
                      ? getClusterForDomain(child.id)
                      : undefined;
                  const isHighlighted =
                    hoveredNodeId === child.id || focusedSatelliteIndex === idx;
                  const isDimmedByCategory =
                    effectiveHighlightCategory !== null &&
                    child.category !== effectiveHighlightCategory;
                  const isDimmedByCluster =
                    activeClusterId !== null &&
                    point.clusterId !== activeClusterId;
                  const isDimmed = isDimmedByCategory || isDimmedByCluster;

                  if (
                    point.clusterCx !== undefined &&
                    point.clusterCy !== undefined
                  ) {
                    const ctrlX = point.clusterCx * 0.62;
                    const ctrlY = point.clusterCy * 0.62;
                    return (
                      <motion.path
                        key={`connector-${activeNode.id}-${child.id}`}
                        d={`M 0 0 Q ${ctrlX} ${ctrlY} ${point.x} ${point.y}`}
                        fill="none"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{
                          pathLength: 1,
                          opacity: isDimmed ? 0.1 : isHighlighted ? 0.95 : 0.65,
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 260,
                          damping: 26,
                          delay: Math.min(idx * 0.01, 0.25),
                        }}
                        stroke={
                          isHighlighted
                            ? childTheme.accentHex
                            : clusterMeta?.connectorStroke ?? childTheme.connectorStroke
                        }
                        strokeWidth={isHighlighted ? 2.4 : 1.35}
                      />
                    );
                  }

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
                        delay: Math.min(idx * 0.012, 0.3),
                      }}
                      stroke={
                        isHighlighted
                          ? childTheme.accentHex
                          : childTheme.connectorStroke
                      }
                      strokeWidth={isHighlighted ? 2.2 : 1.25}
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
                anchoredAtOrigin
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
                  (effectiveHighlightCategory !== null &&
                    child.category !== effectiveHighlightCategory) ||
                  (activeClusterId !== null && point.clusterId !== activeClusterId);

                return (
                  <SatelliteNode
                    key={`${activeNode.id}-${child.id}`}
                    node={child}
                    point={point}
                    childCount={childSubCount}
                    index={idx}
                    isDimmed={isDimmed}
                    isKeyboardFocused={focusedSatelliteIndex === idx}
                    anchoredAtOrigin
                    onSelect={navigateToNode}
                    onHover={setHoveredNodeId}
                  />
                );
              })}
            </AnimatePresence>
          </div>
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
