"use client";

import { PionePattern } from "@/components/common/PionePattern";
import { cn } from "@/lib/utils";
import { Minus, Move, Plus } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { VISUAL_CENTERS, ISLAND_LABELS } from "./constants";
import mapSourceData from "./map-data.json";

export interface ProvinceData {
    id: string;
    name: string;
    count: number;
}

export interface MemberMarker {
    id: string | number;
    fullname: string;
    avatar?: string;
    gender?: string;
    lat: number;
    lng: number;
}

interface MapProps {
    data: ProvinceData[];
    className?: string;
    activeProvinceId?: string | null;
    onProvinceClick?: (id: string | null) => void;
}

interface RawMapData {
    bounds: {
        minLon: number;
        maxLon: number;
        minLat: number;
        maxLat: number;
    };
    provinces: {
        id: string;
        name: string;
        center: [number, number];
        polygons: [number, number][][];
    }[];
}

export function VietnamMap34({
    data = [],
    className,
    activeProvinceId,
    onProvinceClick
}: MapProps) {
    const [mapData] = useState<RawMapData>(mapSourceData as unknown as RawMapData);
    const [hoveredProvince, setHoveredProvince] = useState<string | null>(null);

    const [viewport, setViewport] = useState({ zoom: 1.5, x: -250, y: -250 });
    const [isDragging, setIsDragging] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);

    const dragStartRef = useRef({ x: 0, y: 0 });
    const lastPinchDistanceRef = useRef<number | null>(null);
    const dragAnimationFrameRef = useRef<number | null>(null);
    const pendingViewportRef = useRef<{ x: number, y: number } | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const gRef = useRef<SVGGElement>(null);
    const viewportRef = useRef(viewport);
    useEffect(() => { viewportRef.current = viewport; }, [viewport]);

    const BASE_WIDTH = 1000;
    const BASE_HEIGHT = 1200;

    const getProjection = useMemo(() => {
        if (!mapData) return null;
        const { minLon, maxLon, minLat, maxLat } = mapData.bounds;
        const lonCenter = (minLon + maxLon) / 2;
        const latCenter = (minLat + maxLat) / 2;

        const lonSpan = (maxLon - minLon) * 1.5;
        const latSpan = (maxLat - minLat) * 1.6;

        const latRad = latCenter * Math.PI / 180;
        const aspectCorrection = Math.cos(latRad);

        const scaleX = BASE_WIDTH / lonSpan;
        const scaleY = BASE_HEIGHT / latSpan;
        const scale = Math.min(scaleX, scaleY * aspectCorrection);

        const project = (lon: number, lat: number) => {
            const x = BASE_WIDTH / 2 + (lon - lonCenter) * scale;
            const y = BASE_HEIGHT / 2 - (lat - latCenter) * scale / aspectCorrection;
            return [x, y];
        };

        const projectedProvinces = mapData.provinces.map(province => ({
            ...province,
            path: province.polygons.map(polygon =>
                polygon.map((coord, cIdx) => {
                    const [x, y] = project(coord[0], coord[1]);
                    return `${cIdx === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
                }).join(" ") + " Z"
            )
        }));

        const provinceCenters = mapData.provinces.map(p => {
            const centerCoord = VISUAL_CENTERS[p.name] || p.center;
            const [cx, cy] = project(centerCoord[0], centerCoord[1]);
            return { id: p.id, name: p.name, cx, cy };
        });

        return { project, projectedProvinces, provinceCenters };
    }, [mapData]);

    // Handle intelligent auto-zoom to active province
    useEffect(() => {
        if (!getProjection || !mapData) return;

        if (activeProvinceId) {
            const province = mapData.provinces.find(p => p.id === activeProvinceId);
            if (!province) return;

            const centerGeo = VISUAL_CENTERS[province.name] || province.center;
            const targetZoom = 3.5;
            const [cx, cy] = getProjection.project(centerGeo[0], centerGeo[1]);

            setIsTransitioning(true);
            setViewport({
                zoom: targetZoom,
                x: 500 - cx * targetZoom,
                y: 600 - cy * targetZoom
            });

            const timer = setTimeout(() => setIsTransitioning(false), 700);
            return () => clearTimeout(timer);
        } else {
            setIsTransitioning(true);
            setViewport({
                zoom: 1.5,
                x: -250,
                y: -250
            });
            const timer = setTimeout(() => setIsTransitioning(false), 700);
            return () => clearTimeout(timer);
        }
    }, [activeProvinceId, getProjection, mapData]);

    const updateZoomWithCursor = (calculateNewZoom: (z: number) => number, clientX: number, clientY: number, container: HTMLElement) => {
        const rect = container.getBoundingClientRect();
        const svgScale = Math.min(rect.width / BASE_WIDTH, rect.height / BASE_HEIGHT);
        const dx = (rect.width - BASE_WIDTH * svgScale) / 2;
        const dy = (rect.height - BASE_HEIGHT * svgScale) / 2;

        const mx = (clientX - rect.left - dx) / svgScale;
        const my = (clientY - rect.top - dy) / svgScale;

        setViewport(prev => {
            const newZoom = Math.max(Math.min(calculateNewZoom(prev.zoom), 10), 0.5);
            const f = newZoom / prev.zoom;
            const next = {
                zoom: newZoom,
                x: mx - (mx - prev.x) * f,
                y: my - (my - prev.y) * f
            };
            viewportRef.current = next;
            return next;
        });
    };

    const handleZoomIn = () => {
        setIsTransitioning(true);
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            updateZoomWithCursor(z => z * 1.25, rect.left + rect.width / 2, rect.top + rect.height / 2, containerRef.current);
        }
        setTimeout(() => setIsTransitioning(false), 500);
    };

    const handleZoomOut = () => {
        setIsTransitioning(true);
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            updateZoomWithCursor(z => z / 1.25, rect.left + rect.width / 2, rect.top + rect.height / 2, containerRef.current);
        }
        setTimeout(() => setIsTransitioning(false), 500);
    };

    const handleReset = () => {
        if (activeProvinceId) {
            onProvinceClick?.(null);
        } else {
            setIsTransitioning(true);
            setViewport({
                zoom: 1.5,
                x: -250,
                y: -250
            });
            setTimeout(() => setIsTransitioning(false), 700);
        }
    };



    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.98 : 1.02;
            updateZoomWithCursor(z => z * delta, e.clientX, e.clientY, container);
        };

        container.addEventListener('wheel', onWheel, { passive: false });
        return () => container.removeEventListener('wheel', onWheel);
    }, []);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button !== 0) return;
        setIsTransitioning(false);
        setIsDragging(true);
        dragStartRef.current = { x: e.clientX - viewportRef.current.x, y: e.clientY - viewportRef.current.y };
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !gRef.current) return;
        const newX = e.clientX - dragStartRef.current.x;
        const newY = e.clientY - dragStartRef.current.y;

        viewportRef.current.x = newX;
        viewportRef.current.y = newY;

        gRef.current.setAttribute('transform', `translate(${newX}, ${newY}) scale(${viewportRef.current.zoom})`);
    };

    const handleMouseUp = () => {
        if (isDragging) {
            setIsDragging(false);
            setViewport({ ...viewportRef.current });
        }
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        setIsTransitioning(false);
        if (e.touches.length === 1) {
            const touch = e.touches[0];
            dragStartRef.current = { x: touch.clientX - viewportRef.current.x, y: touch.clientY - viewportRef.current.y };
            setIsDragging(true);
        } else if (e.touches.length === 2) {
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            lastPinchDistanceRef.current = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (e.touches.length === 1 && isDragging && gRef.current) {
            const touch = e.touches[0];
            const newX = touch.clientX - dragStartRef.current.x;
            const newY = touch.clientY - dragStartRef.current.y;
            viewportRef.current.x = newX;
            viewportRef.current.y = newY;
            gRef.current.setAttribute('transform', `translate(${newX}, ${newY}) scale(${viewportRef.current.zoom})`);
        } else if (e.touches.length === 2 && lastPinchDistanceRef.current !== null && containerRef.current) {
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const currentDist = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
            const delta = currentDist / lastPinchDistanceRef.current;

            const pinchCenterX = (touch1.clientX + touch2.clientX) / 2;
            const pinchCenterY = (touch1.clientY + touch2.clientY) / 2;

            updateZoomWithCursor(z => z * delta, pinchCenterX, pinchCenterY, containerRef.current);
            lastPinchDistanceRef.current = currentDist;
        }
    };

    useEffect(() => {
        return () => {
            if (dragAnimationFrameRef.current !== null) {
                cancelAnimationFrame(dragAnimationFrameRef.current);
                dragAnimationFrameRef.current = null;
            }
        };
    }, []);

    const handleTouchEnd = () => {
        setIsDragging(false);
        lastPinchDistanceRef.current = null;
    };

    if (!getProjection) return null;
    const labelFontSize = Math.max(5, 7 / viewport?.zoom);
    const { project, provinceCenters, projectedProvinces } = getProjection;

    // Memory-heavy SVG structure is calculated once per activeProvinceId change
    const mapLayers = useMemo(() => (
        <>
            {projectedProvinces.map((province: any) => {
                const isActive = activeProvinceId === province.id;
                return (
                    <g
                        key={province.id}
                        onClick={(e) => {
                            e.stopPropagation();
                            onProvinceClick?.(isActive ? null : province.id);
                        }}
                        className="group cursor-pointer pointer-events-auto"
                    >
                        {province.path.map((pData: string, pIdx: number) => (
                            <path
                                key={pIdx}
                                d={pData}
                                className={cn(
                                    "province-path stroke-white transition-colors duration-200",
                                    isActive ? "fill-accent" : "fill-[#b3a194] group-hover:fill-[#906f57]"
                                )}
                                style={{
                                    strokeWidth: 0.5,
                                    vectorEffect: 'non-scaling-stroke'
                                }}
                            />
                        ))}
                    </g>
                );
            })}

            {provinceCenters.map((p: any) => (
                <text
                    key={`lbl-${p.id}`}
                    x={p.cx}
                    y={p.cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="fill-white select-none map-label pointer-events-none"
                    style={{
                        fontSize: `${labelFontSize}px`,
                        fontFamily: '"Outfit", "Inter", system-ui, sans-serif'
                    }}
                >
                    {p.name === "Hồ Chí Minh" ? "TP. HCM" : p.name}
                </text>
            ))}
        </>
    ), [projectedProvinces, activeProvinceId, onProvinceClick, provinceCenters]);

    return (
        <div
            ref={containerRef}
            className={cn("relative overflow-hidden cursor-default select-none bg-white h-full w-full touch-none", className)}
        >
            <PionePattern opacity={0.03} size="50%" className="z-0" />
            <style jsx global>{`
                .map-label {
                    text-shadow: 0 1px 4px rgba(98, 63, 39, 0.9), 0 0 10px rgba(98, 63, 39, 0.5);
                    font-weight: 900;
                    letter-spacing: -0.015em;
                }
                .province-path {
                    transition: fill 0.2s ease;
                }
            `}</style>

            <svg
                ref={svgRef}
                viewBox={`0 0 ${BASE_WIDTH} ${BASE_HEIGHT}`}
                preserveAspectRatio="xMidYMid meet"
                className={cn("w-full h-full transform-gpu", isDragging ? "cursor-grabbing" : "cursor-grab")}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                <defs>
                    <filter id="safari-marker-shadow" x="-70%" y="-70%" width="240%" height="240%">
                        <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#623f27" floodOpacity="0.4" />
                    </filter>
                    <linearGradient id="pin-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#b48530" />
                        <stop offset="100%" stopColor="#623f27" />
                    </linearGradient>
                </defs>

                <g
                    ref={gRef}
                    className={cn(isTransitioning && !isDragging ? "transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]" : "transition-none")}
                    transform={`translate(${viewport.x}, ${viewport.y}) scale(${viewport.zoom})`}
                    style={{ willChange: 'transform' }}
                >
                    {mapLayers}

                    <g className="pointer-events-none">
                        {ISLAND_LABELS.map(island => {
                            const [ix, iy] = project(island.lon, island.lat);
                            return (
                                <text
                                    key={island.name}
                                    x={ix}
                                    y={iy}
                                    textAnchor="middle"
                                    dominantBaseline="middle"
                                    className="fill-stone-400 font-black italic tracking-widest"
                                    style={{ fontSize: `${12 / viewport.zoom}px` }}
                                >
                                    {island.name}
                                </text>
                            );
                        })}
                    </g>

                    {mapData.provinces.map((province) => {
                        const count = data.find(d => d.id === province.id)?.count ?? 0;
                        if (count === 0) return null;

                        const center = provinceCenters.find(pc => pc.id === province.id)!;

                        return (
                            <g key={`ptr-${province.id}`} transform={`translate(${center.cx}, ${center.cy})`} className="pointer-events-none">
                                <circle r="0" fill="white" opacity="0.6">
                                    <animate attributeName="r" from="0" to={(20 / viewport.zoom).toString()} dur="2s" repeatCount="indefinite" />
                                    <animate attributeName="opacity" from="0.6" to="0" dur="2s" repeatCount="indefinite" />
                                </circle>

                                <g style={{ transform: `scale(${1.0 / viewport.zoom})` }}>
                                    <path
                                        d="M 0 0 C -6 -10 -18 -15 -18 -26 A 18 18 0 1 1 18 -26 C 18 -15 6 -10 0 0 Z"
                                        className="fill-white"
                                        filter="url(#safari-marker-shadow)"
                                    />
                                    <circle cx="0" cy="-26" r="14" fill="url(#pin-gradient)" />
                                    <text
                                        y="-25"
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        className="fill-white font-black tabular-nums"
                                        style={{ fontSize: '13px', letterSpacing: '-0.5px', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                                    >
                                        {count > 99 ? '99+' : count}
                                    </text>
                                </g>
                            </g>
                        );
                    })}
                </g>
            </svg>

            <div className="absolute right-6 bottom-6 flex flex-col gap-2 z-30">
                <button
                    onClick={handleZoomIn}
                    className="h-10 w-10 flex items-center justify-center bg-white/90 backdrop-blur-xl rounded-xl shadow-lg text-accent hover:bg-accent hover:text-white transition-all transform active:scale-95 border border-[#e7e5e4]"
                >
                    <Plus className="h-5 w-5 stroke-[2.5]" />
                </button>
                <button
                    onClick={handleZoomOut}
                    className="h-10 w-10 flex items-center justify-center bg-white/90 backdrop-blur-xl rounded-xl shadow-lg text-accent hover:bg-accent hover:text-white transition-all transform active:scale-95 border border-[#e7e5e4]"
                >
                    <Minus className="h-5 w-5 stroke-[2.5]" />
                </button>
                <button
                    onClick={handleReset}
                    className="h-10 w-10 mt-1 flex items-center justify-center bg-primary rounded-xl shadow-lg text-white hover:bg-gold transition-all transform active:scale-95"
                >
                    <Move className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
