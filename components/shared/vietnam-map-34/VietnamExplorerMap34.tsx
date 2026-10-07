"use client";

import { PionePattern } from "@/components/common/PionePattern";
import { cn } from "@/lib/utils";
import { Minus, Plus, RotateCcw } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { VISUAL_CENTERS, ISLAND_LABELS, CLAN_NETWORKS, CLAN_COLORS } from "./constants";
import mapSourceData from "./map-data.json";

interface ExplorerMapProps {
    className?: string;
    activeClanId?: string;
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

export function VietnamExplorerMap34({ className, activeClanId = "all" }: ExplorerMapProps) {
    const [mapData] = useState<RawMapData>(mapSourceData as unknown as RawMapData);
    const [pulseCoords, setPulseCoords] = useState<{ x: number, y: number, id: number, scale: number, color: string }[]>([]);

    const [viewport, setViewport] = useState({ zoom: 1.4, x: -200, y: -190 });
    const viewportRef = useRef(viewport);
    useEffect(() => { viewportRef.current = viewport; }, [viewport]);

    const [isDragging, setIsDragging] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0 });
    const lastPinchDistanceRef = useRef<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const gRef = useRef<SVGGElement>(null);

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

    const updateZoomWithCursor = (calculateNewZoom: (z: number) => number, clientX: number, clientY: number, container: HTMLElement) => {
        const rect = container.getBoundingClientRect();
        const svgScale = Math.min(rect.width / 1000, rect.height / 1200);
        const dx = (rect.width - 1000 * svgScale) / 2;
        const dy = (rect.height - 1200 * svgScale) / 2;

        const mx = (clientX - rect.left - dx) / svgScale;
        const my = (clientY - rect.top - dy) / svgScale;

        setViewport(prev => {
            const newZoomRaw = calculateNewZoom(prev.zoom);
            const newZoom = Math.max(Math.min(newZoomRaw, 8), 0.4);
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
            updateZoomWithCursor(z => z * 1.3, rect.left + rect.width / 2, rect.top + rect.height / 2, containerRef.current);
        }
        setTimeout(() => setIsTransitioning(false), 500);
    };

    const handleZoomOut = () => {
        setIsTransitioning(true);
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            updateZoomWithCursor(z => z / 1.3, rect.left + rect.width / 2, rect.top + rect.height / 2, containerRef.current);
        }
        setTimeout(() => setIsTransitioning(false), 500);
    };

    const handleReset = () => {
        setIsTransitioning(true);
        setViewport({ zoom: 1.4, x: -200, y: -190 });
        setTimeout(() => setIsTransitioning(false), 500);
    };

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

        // Dynamic transform without React overhead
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

    const handleTouchEnd = () => {
        if (isDragging) {
            setIsDragging(false);
            setViewport({ ...viewportRef.current });
        }
        lastPinchDistanceRef.current = null;
    };

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const onWheel = (e: WheelEvent) => {
            e.preventDefault();
            const zoomSpeed = 0.002;
            const delta = -e.deltaY * zoomSpeed;
            updateZoomWithCursor(z => z + delta, e.clientX, e.clientY, container);
        };
        container.addEventListener('wheel', onWheel, { passive: false });
        return () => container.removeEventListener('wheel', onWheel);
    }, []);

    const PULSE_PALETTE = ["#623f27", "#b3a194"];

    useEffect(() => {
        if (!mapData) return;
        const interval = setInterval(() => {
            const activeProvinces = activeClanId === "all"
                ? mapData.provinces
                : mapData.provinces.filter(p => CLAN_NETWORKS[activeClanId]?.includes(p.id));
            if (activeProvinces.length === 0) return;
            const pulseCount = Math.floor(Math.random() * 2) + 1;
            const now = Date.now();

            setPulseCoords(prev => {
                const newPulses = [...prev];
                for (let i = 0; i < pulseCount; i++) {
                    const randomProv = activeProvinces[Math.floor(Math.random() * activeProvinces.length)];
                    const coords = VISUAL_CENTERS[randomProv.name] || randomProv.center;
                    const scale = 0.8 + Math.random() * 2.2;
                    const color = activeClanId === "all"
                        ? PULSE_PALETTE[Math.floor(Math.random() * PULSE_PALETTE.length)]
                        : (CLAN_COLORS[activeClanId] || "#623f27");
                    newPulses.push({ x: coords[0], y: coords[1], id: now + i, scale, color });
                }
                return newPulses.slice(-20);
            });
        }, 1200);
        return () => clearInterval(interval);
    }, [mapData, activeClanId]);

    if (!getProjection) {
        return <div className="h-full w-full bg-stone-50 animate-pulse rounded-3xl" />;
    }

    const { project, projectedProvinces, provinceCenters } = getProjection;

    const mapLayers = useMemo(() => (
        <>
            {projectedProvinces.map((province) => (
                <g key={province.id} className="group cursor-pointer">
                    {province.path.map((pData, pIdx) => (
                        <path
                            key={pIdx}
                            d={pData}
                            className="fill-[#b3a194] group-hover:fill-[#906f57] stroke-white transition-colors duration-200"
                            style={{ strokeWidth: 0.5, vectorEffect: 'non-scaling-stroke' }}
                        />
                    ))}
                </g>
            ))}
        </>
    ), [projectedProvinces]);

    return (
        <div
            ref={containerRef}
            className={cn("relative overflow-hidden cursor-default select-none bg-white h-full w-full touch-none", className)}
        >
            <PionePattern opacity={0.03} size="50%" className="z-0" />
            <div className="absolute top-1/2 -translate-y-1/2 right-8 flex flex-col gap-2 z-20 pointer-events-auto">
                <button onClick={handleZoomIn} className="h-10 w-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-stone-900 hover:bg-[#623f27] hover:text-white transition-all border border-stone-100">
                    <Plus className="h-4 w-4" />
                </button>
                <button onClick={handleZoomOut} className="h-10 w-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-stone-900 hover:bg-[#623f27] hover:text-white transition-all border border-stone-100">
                    <Minus className="h-4 w-4" />
                </button>
                <button onClick={handleReset} className="h-10 w-10 bg-white rounded-xl shadow-lg flex items-center justify-center text-stone-400 hover:bg-stone-50 transition-all border border-stone-100">
                    <RotateCcw className="h-4 w-4" />
                </button>
            </div>

            <svg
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
                <g
                    ref={gRef}
                    className={cn(isTransitioning && !isDragging ? "transition-transform duration-500 ease-out" : "transition-none")}
                    transform={`translate(${viewport.x}, ${viewport.y}) scale(${viewport.zoom})`}
                    style={{ willChange: 'transform' }}
                >
                    {mapLayers}

                    <g className="pointer-events-none">
                        {provinceCenters.map(p => (
                            <text
                                key={`lbl-${p.id}`}
                                x={p.cx}
                                y={p.cy}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                className="fill-white font-bold opacity-80"
                                style={{ fontSize: '7px', pointerEvents: 'none', textShadow: '0 0.5px 2px rgba(0,0,0,0.3)' }}
                            >
                                {p.name === "Hồ Chí Minh" ? "TP. HCM" : p.name}
                            </text>
                        ))}
                    </g>

                    <g className="pointer-events-none">
                        {pulseCoords.map(pulse => {
                            const [x, y] = project(pulse.x, pulse.y);
                            return (
                                <g key={pulse.id} transform={`translate(${x}, ${y})`}>
                                    <circle r="0" fill={pulse.color} opacity="0.6">
                                        <animate attributeName="r" from="0" to={(24 * pulse.scale / viewport.zoom).toString()} dur="2s" repeatCount="indefinite" />
                                        <animate attributeName="opacity" from="0.6" to="0" dur="2s" repeatCount="indefinite" />
                                    </circle>
                                    <circle r={(4 / viewport.zoom).toString()} fill={pulse.color} />
                                </g>
                            );
                        })}
                    </g>
                </g>
            </svg>
        </div>
    );
}
