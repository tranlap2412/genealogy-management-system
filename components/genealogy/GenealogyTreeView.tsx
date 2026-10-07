"use client";

import { PionePattern } from "@/components/common/PionePattern";

import { Loader } from "@/components/common/Loader";
import { Button } from "@/components/ui/button";
import { useGenealogyPermissions } from "@/lib/hooks/use-genealogy-permissions";
import { GenealogyMember, GenealogyTreeDetail } from "@/lib/types/genealogy";
import { cn } from "@/lib/utils";
import { GenealogyTreeTableView } from "./GenealogyTreeTableView";
import { CompactNode } from "./tree-modes/CompactNode";
import { useIsMobile } from "@/lib/hooks/use-mobile";
import {
    ActionButtons,
    AvatarSet,
    BranchHighlightButton,
    GenerationBadge,
    GitBranchBadge,
    IdentityLabels, NodeBackground, NODE_LAYOUT
} from "./tree-components/NodeComponents";
import { TreeControls } from "./TreeControls";

import { useGenealogyModals } from "@/lib/state/useGenealogyModals";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { CustomNodeElementProps, RawNodeDatum } from "react-d3-tree";

const Tree = dynamic(() => import("react-d3-tree"), { ssr: false });

export interface TreeNodeMember {
    id: string;
    firstName: string;
    lastName: string;
    generation: number;
    birthDate: string;
    deathDate?: string;
    isAlive: boolean;
    isVerified: boolean;
    isLinked: boolean;
    avatar?: string | null;
    gender: 'male' | 'female' | 'other';
    otherParentName?: string;
    otherParentAvatar?: string | null;
    otherParentGender?: 'male' | 'female' | 'other';
}

export interface Spouse {
    id: string;
    firstName: string;
    lastName: string;
    birthDate: string;
    isVerified: boolean;
    gender?: 'male' | 'female' | 'other';
    avatar?: string | null;
}

interface D3TreeNode {
    name: string;
    attributes: D3TreeNodeAttributes;
    children?: D3TreeNode[];
    parentSortId?: number;
}

interface D3TreeNodeAttributes {
    id?: string;
    generation?: number;
    birthDate?: string;
    isAlive?: boolean;
    isVerified?: boolean;
    isLinked?: boolean;
    lastName?: string;
    firstName?: string;
    avatar?: string | null;
    gender?: 'male' | 'female' | 'other';
    spouses?: Spouse[];
    otherParentName?: string;
    otherParentAvatar?: string | null;
    otherParentGender?: 'male' | 'female' | 'other';
    branchIndex?: number;
    rawMember?: GenealogyMember;
    isSpacer?: boolean;
    isVirtual?: boolean;
}

interface TreeLinkPoint {
    x: number;
    y: number;
    data: { attributes?: D3TreeNodeAttributes };
}

interface TreeLinkData {
    source: TreeLinkPoint;
    target: TreeLinkPoint;
}

interface TreePoint {
    x: number;
    y: number;
}

import { Ghost } from "lucide-react";


interface GenealogyTreeViewProps {
    treeLoading: boolean;
    treeData: GenealogyTreeDetail | null;
    setMemberId: (id: number | null) => void;
    selectedMemberId: number | null;
}

export function GenealogyTreeView({
    treeLoading,
    treeData,
    setMemberId,
    selectedMemberId,
}: GenealogyTreeViewProps) {
    const isMobile = useIsMobile();
    const TREE_ZOOM = isMobile ? 0.38 : 0.45;
    const { setModalState } = useGenealogyModals();
    const containerElementRef = useRef<HTMLDivElement | null>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const nodePositionMapRef = useRef<Map<number, TreePoint>>(new Map());
    const translateRef = useRef({ x: 0, y: 120 });
    const focusAnimationFrameRef = useRef<number | null>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [translate, setTranslate] = useState({ x: 0, y: 120 });
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
    const [debouncedFocusTerm, setDebouncedFocusTerm] = useState("");
    const [activeSearchMatchIndex, setActiveSearchMatchIndex] = useState(0);
    const [isSearching, setIsSearching] = useState(false);
    const [renderMode, setRenderMode] = useState<'vertical' | 'compact' | 'traditional'>('vertical');
    const [isModeSwitching, setIsModeSwitching] = useState(false);
    const [pathFuncType, setPathFuncType] = useState<'diagonal' | 'elbow' | 'straight' | 'step'>('elbow');
    const [activeBranchRootId, setActiveBranchRootId] = useState<number | null>(null);
    const [, startModeTransition] = useTransition();
    const { canManageMember, getDeniedReason } = useGenealogyPermissions(treeData?.tree?.user_role);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedFocusTerm(searchTerm);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        const handleFSChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener("fullscreenchange", handleFSChange);
        return () => document.removeEventListener("fullscreenchange", handleFSChange);
    }, []);

    const handleSearchToggle = useCallback(() => {
        if (isSearching) {
            setSearchTerm("");
            setActiveSearchMatchIndex(0);
        }
        setIsSearching(!isSearching);
    }, [isSearching]);

    const handleSearchTermChange = useCallback((val: string) => {
        setSearchTerm(val);
        setActiveSearchMatchIndex(0);
    }, []);

    const handleRenderModeChange = useCallback((mode: 'vertical' | 'compact' | 'traditional') => {
        if (mode === renderMode) return;
        setIsModeSwitching(true);

        // Refocus center when switching modes
        if (containerElementRef.current) {
            const { width } = containerElementRef.current.getBoundingClientRect();
            setTranslate({ x: width / 2, y: 120 });
        }

        startModeTransition(() => {
            setRenderMode(mode);
        });
    }, [renderMode, startModeTransition]);

    useEffect(() => {
        if (!isModeSwitching) return;
        const timer = window.setTimeout(() => setIsModeSwitching(false), 220);
        return () => window.clearTimeout(timer);
    }, [isModeSwitching, renderMode]);

    const handleToggleFullscreen = useCallback(() => {
        if (!containerElementRef.current) return;
        if (!document.fullscreenElement) {
            containerElementRef.current.requestFullscreen().catch((err) => {
                console.error(`Error attempting to enable full-screen mode: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    }, []);

    const containerRef = useCallback((container: HTMLDivElement | null) => {
        if (container !== null) {
            containerElementRef.current = container;
            const { width } = container.getBoundingClientRect();
            setTranslate({ x: width / 2, y: 120 });
        }
    }, []);

    useEffect(() => {
        if (isSearching) {
            searchInputRef.current?.focus();
        }
    }, [isSearching]);

    useEffect(() => {
        translateRef.current = translate;
    }, [translate]);

    const hierarchicalData = useMemo(() => {
        if (!treeData || treeData.nodes.length === 0) return null;

        const memberMap = new Map<number, GenealogyMember & { level: number }>();
        treeData.nodes.forEach((n) => memberMap.set(n.id, n));
        const parentEdgeTypes = new Set(["FATHER_OF", "MOTHER_OF", "ADOPTIVE_FATHER_OF", "ADOPTIVE_MOTHER_OF", "blood"]);
        const childEdgeTypes = new Set(["CHILD_OF", "ADOPTED_CHILD_OF", "STEP_CHILD_OF"]);
        const childrenFromSourceParent = new Map<number, Array<{ childId: number; parentIdInEdge: number }>>();
        const childrenFromTargetParent = new Map<number, Array<{ childId: number; parentIdInEdge: number }>>();
        const spouseIdsByMember = new Map<number, number[]>();

        treeData.edges.forEach((edge) => {
            if (edge.type === "SPOUSE_OF") {
                const left = spouseIdsByMember.get(edge.from) ?? [];
                left.push(edge.to);
                spouseIdsByMember.set(edge.from, left);
                const right = spouseIdsByMember.get(edge.to) ?? [];
                right.push(edge.from);
                spouseIdsByMember.set(edge.to, right);
                return;
            }

            if (parentEdgeTypes.has(edge.type)) {
                const list = childrenFromSourceParent.get(edge.from) ?? [];
                list.push({ childId: edge.to, parentIdInEdge: edge.from });
                childrenFromSourceParent.set(edge.from, list);
                return;
            }

            if (childEdgeTypes.has(edge.type)) {
                const list = childrenFromTargetParent.get(edge.to) ?? [];
                list.push({ childId: edge.from, parentIdInEdge: edge.to });
                childrenFromTargetParent.set(edge.to, list);
            }
        });

        const visited = new Set<number>();

        const buildNode = (memberId: number, branchIndex?: number): D3TreeNode | null => {
            if (visited.has(memberId)) return null;
            const member = memberMap.get(memberId);
            if (!member) return null;

            visited.add(memberId);

            const spousesData = (spouseIdsByMember.get(memberId) ?? []).reduce<Spouse[]>((acc, spouseId) => {
                const s = memberMap.get(spouseId);
                if (!s) return acc;
                acc.push({
                    id: String(s.id),
                    firstName: s.fullname,
                    lastName: "",
                    birthDate: s.date_of_birth || "",
                    isVerified: !!s.linked_user_id,
                    gender: s.gender,
                    avatar: s.avatar
                });
                return acc;
            }, []);

            const spouseIds = spousesData.map((s: Spouse) => Number(s.id));
            const parentCandidates = [memberId, ...spouseIds];
            const childLinks: Array<{ childId: number; parentIdInEdge: number }> = [];
            parentCandidates.forEach((parentId) => {
                const fromParentEdges = childrenFromSourceParent.get(parentId);
                if (fromParentEdges?.length) childLinks.push(...fromParentEdges);
                const toParentEdges = childrenFromTargetParent.get(parentId);
                if (toParentEdges?.length) childLinks.push(...toParentEdges);
            });

            const childrenNodes: D3TreeNode[] = [];
            const addedChildIdsInThisNode = new Set<number>();

            childLinks.forEach(({ childId, parentIdInEdge }) => {
                if (!addedChildIdsInThisNode.has(childId)) {
                    const otherParent = spouseIds.includes(parentIdInEdge) ? memberMap.get(parentIdInEdge) : null;

                    const childNode = buildNode(childId, branchIndex);
                    if (childNode) {
                        if (otherParent) {
                            childNode.attributes.otherParentName = otherParent.fullname;
                            childNode.attributes.otherParentAvatar = otherParent.avatar;
                            childNode.attributes.otherParentGender = otherParent.gender;
                        }
                        childNode.attributes.branchIndex = branchIndex;
                        childNode.parentSortId = parentIdInEdge;
                        childrenNodes.push(childNode);
                        addedChildIdsInThisNode.add(childId);
                    }
                }
            });

            const sortedChildren = [...childrenNodes].sort((a, b) => (a.parentSortId || 0) - (b.parentSortId || 0));

            return {
                name: member.fullname,
                attributes: {
                    id: String(member.id),
                    generation: member.level || 0,
                    birthDate: member.date_of_birth || "",
                    isAlive: !member.date_of_death,
                    isVerified: member.status === 'ACTIVE' || !!member.linked_user_id,
                    isLinked: !!member.linked_user_id,
                    lastName: "",
                    firstName: member.fullname,
                    avatar: member.avatar,
                    gender: member.gender,
                    spouses: spousesData,
                    branchIndex,
                    rawMember: member
                },
                children: sortedChildren.length > 0 ? sortedChildren : undefined,
            };
        };

        const effectiveRoots = (treeData.roots && treeData.roots.length > 0)
            ? treeData.roots
            : (() => {
                const childIds = new Set<number>();
                treeData.edges.forEach((edge) => {
                    if (childEdgeTypes.has(edge.type)) childIds.add(edge.from);
                });
                return treeData.nodes
                    .filter(n => !childIds.has(n.id))
                    .map(n => ({ id: n.id } as GenealogyMember));
            })();

        if (effectiveRoots.length > 1) {
            const realRoots = effectiveRoots.map((r, idx) => buildNode(r.id, idx)).filter((n): n is D3TreeNode => !!n);
            const spacedChildren: D3TreeNode[] = [];

            realRoots.forEach((root: D3TreeNode, idx: number) => {
                spacedChildren.push(root);
                if (idx < realRoots.length - 1) {
                    for (let s = 1; s <= 3; s++) {
                        spacedChildren.push({
                            name: "spacer",
                            attributes: { isSpacer: true, id: `spacer-${s}-${idx}` }
                        });
                    }
                }
            });

            return {
                name: treeData.tree.name,
                attributes: { isVirtual: true },
                children: spacedChildren
            };
        } else if (effectiveRoots.length === 1) {
            return buildNode(effectiveRoots[0].id, 0);
        }

        return null;
    }, [treeData]);

    const highlightedBranchNodeIds = useMemo(() => {
        if (!hierarchicalData || !activeBranchRootId) return new Set<number>();

        const findNodeById = (node: D3TreeNode | null, id: number): D3TreeNode | null => {
            if (!node) return null;
            if (Number(node.attributes?.id) === id) return node;
            if (!node.children?.length) return null;

            for (const child of node.children) {
                const found = findNodeById(child, id);
                if (found) return found;
            }
            return null;
        };

        const collectDescendantIds = (node: D3TreeNode, acc: Set<number>) => {
            if (!node?.attributes?.id) return;
            acc.add(Number(node.attributes.id));
            node.children?.forEach((child) => collectDescendantIds(child, acc));
        };

        const rootNode = findNodeById(hierarchicalData as D3TreeNode, activeBranchRootId);
        const ids = new Set<number>();
        if (rootNode) {
            collectDescendantIds(rootNode, ids);
        }
        return ids;
    }, [hierarchicalData, activeBranchRootId]);

    const searchMatchNodeIds = useMemo(() => {
        const keyword = debouncedSearchTerm.trim().toLowerCase();
        if (!hierarchicalData || keyword.length <= 1) return [];

        const matched: number[] = [];

        const collectMatches = (node: D3TreeNode | null): void => {
            if (!node) return;
            const attrs = node.attributes;
            if (!attrs?.isSpacer && !attrs?.isVirtual && attrs?.id) {
                const nodeName = (attrs.firstName || "").toLowerCase();
                if (nodeName.includes(keyword)) matched.push(Number(attrs.id));
            }

            for (const child of node.children || []) {
                collectMatches(child);
            }
        };

        collectMatches(hierarchicalData);
        return matched;
    }, [hierarchicalData, debouncedSearchTerm]);

    const focusedSearchNodeId = useMemo(() => {
        if (debouncedFocusTerm.trim().length <= 1 || searchMatchNodeIds.length === 0) return null;
        const safeIndex = ((activeSearchMatchIndex % searchMatchNodeIds.length) + searchMatchNodeIds.length) % searchMatchNodeIds.length;
        return searchMatchNodeIds[safeIndex] ?? null;
    }, [debouncedFocusTerm, searchMatchNodeIds, activeSearchMatchIndex]);

    const handleSearchPrev = useCallback(() => {
        if (searchMatchNodeIds.length === 0) return;
        setActiveSearchMatchIndex((prev) => (prev - 1 + searchMatchNodeIds.length) % searchMatchNodeIds.length);
    }, [searchMatchNodeIds]);

    const handleSearchNext = useCallback(() => {
        if (searchMatchNodeIds.length === 0) return;
        setActiveSearchMatchIndex((prev) => (prev + 1) % searchMatchNodeIds.length);
    }, [searchMatchNodeIds]);

    useEffect(() => {
        if (!focusedSearchNodeId || renderMode !== "vertical") return;

        let attempts = 0;
        const maxAttempts = 30;

        const focusNode = () => {
            const container = containerElementRef.current;
            if (!container) return;

            const nodePoint = nodePositionMapRef.current.get(focusedSearchNodeId);
            if (!nodePoint) {
                if (attempts < maxAttempts) {
                    attempts += 1;
                    requestAnimationFrame(focusNode);
                }
                return;
            }

            const { width, height } = container.getBoundingClientRect();
            const targetX = width / 2;
            const targetY = Math.min(height * 0.32, 260);
            const nextTranslate = {
                x: targetX - (nodePoint.x * TREE_ZOOM),
                y: targetY - (nodePoint.y * TREE_ZOOM),
            };
            const from = translateRef.current;
            const deltaX = nextTranslate.x - from.x;
            const deltaY = nextTranslate.y - from.y;

            if (Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1) return;

            if (focusAnimationFrameRef.current) {
                cancelAnimationFrame(focusAnimationFrameRef.current);
            }

            const durationMs = 280;
            const start = performance.now();
            const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

            const animate = (timestamp: number) => {
                const progress = Math.min(1, (timestamp - start) / durationMs);
                const eased = easeOutCubic(progress);
                const value = {
                    x: from.x + (deltaX * eased),
                    y: from.y + (deltaY * eased),
                };
                translateRef.current = value;
                setTranslate(value);

                if (progress < 1) {
                    focusAnimationFrameRef.current = requestAnimationFrame(animate);
                } else {
                    focusAnimationFrameRef.current = null;
                }
            };

            focusAnimationFrameRef.current = requestAnimationFrame(animate);
        };

        requestAnimationFrame(focusNode);
        return () => {
            if (focusAnimationFrameRef.current) {
                cancelAnimationFrame(focusAnimationFrameRef.current);
                focusAnimationFrameRef.current = null;
            }
        };
    }, [focusedSearchNodeId, renderMode, TREE_ZOOM]);

    const renderCustomNode = useCallback(({ nodeDatum, toggleNode, hierarchyPointNode }: CustomNodeElementProps) => {
        const attrs = (nodeDatum.attributes ?? {}) as unknown as D3TreeNodeAttributes;
        if (!attrs?.id || attrs?.isSpacer) return null;
        nodePositionMapRef.current.set(Number(attrs.id), {
            x: hierarchyPointNode.x,
            y: hierarchyPointNode.y,
        });

        const spouses = attrs.spouses || [];
        const isMemberSelected = selectedMemberId === Number(attrs.id);

        const cardWidth = spouses.length > 0 ? NODE_LAYOUT.CARD.COUPLE_WIDTH : NODE_LAYOUT.CARD.SINGLE_WIDTH;
        const cardHeight = spouses.length === 0 || spouses.length === 1 ? NODE_LAYOUT.CARD.BASE_HEIGHT
            : (spouses.length === 2 ? NODE_LAYOUT.CARD.HEIGHT_SPOUSE_2 : NODE_LAYOUT.CARD.HEIGHT_SPOUSE_MAX);

        const member: TreeNodeMember = {
            id: attrs.id,
            firstName: attrs.firstName || "",
            lastName: attrs.lastName || "",
            generation: attrs.generation || 1,
            birthDate: attrs.birthDate || "K.Rõ",
            deathDate: attrs.rawMember?.date_of_death ?? undefined,
            isAlive: attrs.isAlive ?? true,
            isVerified: attrs.isVerified ?? false,
            isLinked: attrs.isLinked ?? false,
            avatar: attrs.avatar,
            gender: attrs.gender || "male",
            otherParentName: attrs.otherParentName,
            otherParentAvatar: attrs.otherParentAvatar,
            otherParentGender: attrs.otherParentGender
        };

        const isMatch = debouncedSearchTerm.length > 1 && member.firstName.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
        const hasChildren = !!(nodeDatum.children && nodeDatum.children.length);
        const branchIndex = attrs?.branchIndex;
        const isBranchRootActive = activeBranchRootId === Number(attrs.id);
        const isBranchNodeHighlighted = highlightedBranchNodeIds.has(Number(attrs.id));

        return (
            <g data-node-id={attrs.id}>
                <NodeBackground
                    width={cardWidth}
                    height={cardHeight}
                    isMatch={isMatch || isBranchNodeHighlighted || isMemberSelected}
                    branchIndex={branchIndex}
                />
                <GenerationBadge width={cardWidth} member={member} />
                <GitBranchBadge centerX={cardWidth / 2} hasChildren={hasChildren} />
                <rect
                    x={-cardWidth / 2} y={-70} width={cardWidth} height={cardHeight}
                    fill="transparent" stroke="none" className="cursor-pointer"
                    onClick={toggleNode}
                />
                <BranchHighlightButton
                    centerX={cardWidth / 2}
                    hasChildren={hasChildren}
                    isActive={isBranchRootActive}
                    onToggle={() => {
                        const nodeId = Number(attrs.id);
                        setActiveBranchRootId((prev) => (prev === nodeId ? null : nodeId));
                    }}
                />
                <AvatarSet
                    width={cardWidth}
                    member={member}
                    spouses={spouses}
                    isMatch={isMatch}
                    onSpouseClick={setMemberId}
                    onNodeClick={toggleNode}
                />
                <IdentityLabels
                    width={cardWidth}
                    member={member}
                    spouses={spouses}
                    isMatch={isMatch || isBranchNodeHighlighted || isMemberSelected}
                />
                <ActionButtons
                    width={cardWidth}
                    member={member}
                    spouses={spouses}
                    onMemberClick={setMemberId}
                />
            </g>
        );
    }, [selectedMemberId, debouncedSearchTerm, setMemberId, activeBranchRootId, highlightedBranchNodeIds]);

    const renderCompactNode = useCallback(({ nodeDatum, toggleNode, hierarchyPointNode }: CustomNodeElementProps) => {
        const attrs = (nodeDatum.attributes ?? {}) as unknown as D3TreeNodeAttributes;
        if (!attrs?.id || attrs?.isSpacer) return null;
        nodePositionMapRef.current.set(Number(attrs.id), {
            x: hierarchyPointNode.x,
            y: hierarchyPointNode.y,
        });
        const nodeId = Number(attrs.id);
        const hasChildren = !!(nodeDatum.children && nodeDatum.children.length);
        const isBranchRootActive = activeBranchRootId === nodeId;
        const isBranchNodeHighlighted = highlightedBranchNodeIds.has(nodeId);

        return (
            <CompactNode
                nodeDatum={nodeDatum as unknown as {
                    __rd3t: { collapsed: boolean };
                    children?: unknown[];
                    attributes?: {
                        id?: number | string;
                        firstName?: string;
                        gender?: "male" | "female" | "other";
                        avatar?: string | null;
                        generation?: number;
                        spouses?: Array<{ firstName?: string }>;
                    };
                }}
                toggleNode={toggleNode}
                onSelect={setMemberId}
                searchTerm={debouncedSearchTerm}
                hasChildren={hasChildren}
                isBranchRootActive={isBranchRootActive}
                isBranchNodeHighlighted={isBranchNodeHighlighted}
                onToggleBranch={() => {
                    setActiveBranchRootId((prev) => (prev === nodeId ? null : nodeId));
                }}
            />
        );
    }, [setMemberId, debouncedSearchTerm, activeBranchRootId, highlightedBranchNodeIds]);

    const customPathFunc = useCallback((linkData: TreeLinkData) => {
        const { source, target } = linkData;
        if (source.data.attributes?.isVirtual || target.data.attributes?.isSpacer) {
            return "";
        }

        const { x: sx, y: sy } = source;
        const { x: tx, y: ty } = target;

        if (pathFuncType === 'straight') {
            return `M${sx},${sy}L${tx},${ty}`;
        }
        if (pathFuncType === 'elbow') {
            return `M${sx},${sy}V${(sy + ty) / 2}H${tx}V${ty}`;
        }
        if (pathFuncType === 'step') {
            return `M${sx},${sy}V${ty}H${tx}`;
        }

        // Default: diagonal / curved
        return `M${sx},${sy}C${sx},${(sy + ty) / 2} ${tx},${(sy + ty) / 2} ${tx},${ty}`;
    }, [pathFuncType]);

    const pathClassFunc = useCallback((linkData: TreeLinkData) => {
        const targetId = Number(linkData?.target?.data?.attributes?.id);
        if (renderMode === "compact") {
            if (targetId && highlightedBranchNodeIds.has(targetId)) {
                return "rd3t-link rd3t-link--compact rd3t-link--compact-highlighted";
            }
            return "rd3t-link rd3t-link--compact";
        }
        if (targetId && highlightedBranchNodeIds.has(targetId)) {
            return "rd3t-link rd3t-link--highlighted";
        }
        return "rd3t-link";
    }, [highlightedBranchNodeIds, renderMode]);

    return (
        <div ref={containerRef} className={cn(
            "relative w-full overflow-hidden transition-all duration-500",
            isFullscreen
                ? "h-dvh bg-white rounded-none border-none shadow-none z-9999"
                : "min-h-[calc(100vh-220px)] sm:min-h-[calc(100vh-280px)] h-[calc(100vh-220px)] sm:h-[calc(100vh-280px)] rounded-4xl sm:rounded-[3.5rem] border border-stone-200 bg-stone-50/20 shadow-2xl shadow-stone-200/40"
        )}>
            {!isFullscreen && (
                <>
                    <PionePattern opacity={0.04} size="30%" />
                    <div className="absolute inset-0 pointer-events-none bg-linear-to-tr from-stone-100/10 via-transparent to-stone-100/5" />
                </>
            )}
            {treeLoading ? (
                <div className="flex h-full w-full items-center justify-center bg-stone-50/20">
                    <Loader message="Đang phác thảo phả đồ..." />
                </div>
            ) : hierarchicalData ? (
                <div className={cn(
                    "h-full w-full transition-opacity duration-200 relative",
                    isModeSwitching ? "opacity-90" : "opacity-100"
                )}>
                    {renderMode === 'traditional' ? (
                        <div className="h-full overflow-y-auto p-4 sm:p-8">
                            <GenealogyTreeTableView
                                data={treeData}
                                isLoading={treeLoading}
                                onSelectMember={setMemberId}
                            />
                        </div>
                    ) : (
                        <Tree
                            data={hierarchicalData as unknown as RawNodeDatum}
                            translate={translate}
                            zoom={TREE_ZOOM}
                            orientation="vertical"
                            renderCustomNodeElement={renderMode === "compact" ? renderCompactNode : renderCustomNode}
                            pathFunc={customPathFunc}
                            pathClassFunc={pathClassFunc}
                            nodeSize={renderMode === "compact" ? { x: 160, y: 170 } : { x: 250, y: 440 }}
                            separation={renderMode === "compact" ? { siblings: 0.70, nonSiblings: 1.0 } : { siblings: 1.2, nonSiblings: 2.2 }}
                            zoomable={true}
                            scaleExtent={{ min: 0.1, max: 2 }}
                            initialDepth={10}
                            transitionDuration={isSearching || isModeSwitching ? 0 : 700}
                            enableLegacyTransitions={true}
                        />
                    )}
                    <TreeControls
                        isSearching={isSearching}
                        searchTerm={searchTerm}
                        setSearchTerm={handleSearchTermChange}
                        handleSearchToggle={handleSearchToggle}
                        searchInputRef={searchInputRef}
                        searchMatchTotal={searchMatchNodeIds.length}
                        activeSearchMatchIndex={activeSearchMatchIndex}
                        onSearchPrev={handleSearchPrev}
                        onSearchNext={handleSearchNext}
                        renderMode={renderMode}
                        setRenderMode={handleRenderModeChange}
                        setTranslate={setTranslate}
                        handleToggleFullscreen={handleToggleFullscreen}
                        pathFuncType={pathFuncType}
                        setPathFuncType={setPathFuncType}
                        canManageMember={canManageMember}
                        manageMemberDeniedReason={getDeniedReason("can_manage_member")}
                    />
                    {isModeSwitching && (
                        <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/55 backdrop-blur-[1px]">
                            <Loader message="Đang dựng lại cây phả hệ..." />
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex h-full w-full items-center justify-center">
                    <div className="text-center bg-white p-12 rounded-[3.5rem] border border-stone-100 shadow-2xl">
                        <div className="h-24 w-24 bg-stone-50 rounded-4xl flex items-center justify-center mx-auto mb-8 border border-stone-100 shadow-inner">
                            <Ghost className="h-12 w-12 text-stone-500" />
                        </div>
                        <p className="text-stone-500 font-bold uppercase tracking-[0.18em] text-[13px]">Gia tộc chưa có dữ liệu</p>
                        <p className="text-stone-500 text-sm mt-3 mb-8">Hãy khởi tạo thành viên đầu tiên để bắt đầu phả hệ.</p>
                        <Button
                            className="h-14 px-10 rounded-full font-bold uppercase tracking-widest disabled:opacity-60"
                            disabled={!canManageMember}
                            title={!canManageMember ? getDeniedReason("can_manage_member") : "Khởi tạo dòng tộc"}
                            onClick={() => {
                                setModalState(s => ({ ...s, memberModal: { ...s.memberModal, open: true, editee: null } }));
                            }}
                        >
                            Khởi tạo dòng tộc
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
