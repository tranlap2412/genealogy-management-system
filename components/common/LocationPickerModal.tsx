"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, MapPin, Navigation, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface LocationPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (lat: number, lng: number, address?: string) => void;
  initialLat?: number | null;
  initialLng?: number | null;
  title?: string;
}

declare global {
  interface Window {
    L?: LeafletLike;
  }
}

type LeafletLatLng = { lat: number; lng: number };
type LeafletMouseEvent = { latlng: LeafletLatLng };
type LeafletMarkerEvent = { target: { getLatLng: () => LeafletLatLng } };
type LeafletMap = {
  remove: () => void;
  setView: (coords: [number, number], zoom: number) => void;
  on: (event: "click", handler: (e: LeafletMouseEvent) => void) => void;
};
type LeafletMarker = {
  setLatLng: (coords: [number, number]) => void;
  on: (event: "dragend", handler: (e: LeafletMarkerEvent) => void) => void;
};
type LeafletLike = {
  map: (element: HTMLElement, options: { center: [number, number]; zoom: number; zoomControl: boolean }) => LeafletMap;
  tileLayer: (url: string, options: { attribution: string }) => { addTo: (map: LeafletMap) => void };
  control: { zoom: (options: { position: "bottomright" }) => { addTo: (map: LeafletMap) => void } };
  marker: (coords: [number, number], options: { draggable: boolean }) => { addTo: (map: LeafletMap) => LeafletMarker };
};

export function LocationPickerModal({
  open,
  onClose,
  onSelect,
  initialLat,
  initialLng,
  title = "Chọn vị trí trên bản đồ",
}: LocationPickerModalProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<LeafletMap | null>(null);
  const leafletMarkerRef = useRef<LeafletMarker | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number } | null>(
    (initialLat !== null && initialLng !== null)
      ? { lat: Number(initialLat), lng: Number(initialLng) }
      : null
  );

  useEffect(() => {
    if (!open) return;

    const loadLeaflet = () => {
      // Load CSS
      if (!document.getElementById("leaflet-css")) {
        const link = document.createElement("link");
        link.id = "leaflet-css";
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      // Load JS
      if (window.L) {
        initMap();
        return;
      }

      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.async = true;
      script.onload = initMap;
      document.body.appendChild(script);
    };

    const initMap = () => {
      if (!mapRef.current || !window.L) return;

      // Clean up previous map instance
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
      }

      const L = window.L;
      const center = selectedCoords || { lat: 10.762622, lng: 106.660172 };

      const map = L.map(mapRef.current, {
        center: [center.lat, center.lng],
        zoom: 15,
        zoomControl: false,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(map);

      // Add zoom control to bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const marker = L.marker([center.lat, center.lng], {
        draggable: true,
      }).addTo(map);

      // Custom icon to match theme if possible, otherwise default
      // For now using default marker, but we can style it later

      map.on("click", (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        setSelectedCoords({ lat, lng });
      });

      marker.on("dragend", (e) => {
        const { lat, lng } = e.target.getLatLng();
        setSelectedCoords({ lat, lng });
      });

      leafletMapRef.current = map;
      leafletMarkerRef.current = marker;
      setLoading(false);
    };

    loadLeaflet();

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Trình duyệt của bạn không hỗ trợ định vị.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        if (leafletMapRef.current && leafletMarkerRef.current) {
          leafletMapRef.current.setView([latitude, longitude], 16);
          leafletMarkerRef.current.setLatLng([latitude, longitude]);
          setSelectedCoords({ lat: latitude, lng: longitude });
        }
        setLoading(false);
      },
      (error) => {
        console.error("Geolocation error:", error);
        alert("Không thể lấy vị trí hiện tại của bạn.");
        setLoading(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSearch = async () => {
    if (!searchQuery || !window.L) return;
    setLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newLat = parseFloat(lat);
        const newLng = parseFloat(lon);

        if (leafletMapRef.current && leafletMarkerRef.current) {
          leafletMapRef.current.setView([newLat, newLng], 15);
          leafletMarkerRef.current.setLatLng([newLat, newLng]);
          setSelectedCoords({ lat: newLat, lng: newLng });
        }
      }
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (selectedCoords) {
      onSelect(selectedCoords.lat, selectedCoords.lng);
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-stone-900/40 p-4 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <div
        className="flex h-[85vh] sm:h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl sm:rounded-[2.5rem] border border-stone-200 bg-white shadow-2xl animate-in zoom-in-95 duration-300 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-stone-100 bg-stone-50/50 px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <h2 className="font-heading text-xl font-bold text-stone-900">{title}</h2>
            <p className="text-[13px] text-stone-500">Tìm kiếm địa chỉ hoặc click trực tiếp vào bản đồ để chọn vị trí.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-stone-100 p-2.5 text-stone-500 transition-all hover:bg-stone-200 hover:text-stone-900 shadow-sm ring-1 ring-stone-900/5 active:scale-95 z-10"
            aria-label="Đóng"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="relative flex-1 bg-stone-50">
          <div className="absolute left-4 right-4 top-4 z-1000 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
              <Input
                placeholder="Ví dụ: 300 Phan Văn Trị, Gò Vấp..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                className="h-11 rounded-full border-stone-200 bg-white/95 pl-10 shadow-lg backdrop-blur-sm focus:border-accent"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleGetCurrentLocation}
              disabled={loading}
              title="Sử dụng vị trí hiện tại"
              className="rounded-full h-11 w-11 shrink-0 bg-white/95 shadow-lg backdrop-blur-sm border-stone-200 text-stone-600 hover:text-accent"
            >
              <Navigation className="h-4 w-4 fill-current" />
            </Button>
            <Button onClick={handleSearch} disabled={loading} className="rounded-full h-11 px-6 shadow-lg">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Tìm kiếm"}
            </Button>
          </div>

          <div ref={mapRef} className="h-full w-full z-0" />

          {loading && (
            <div className="absolute inset-0 z-1001 flex items-center justify-center bg-white/50 backdrop-blur-[1px]">
              <Loader2 className="h-8 w-8 animate-spin text-accent" />
            </div>
          )}

          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-1000 rounded-full bg-white/95 px-6 py-2 shadow-xl border border-stone-200 flex items-center gap-3 backdrop-blur-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white">
              <MapPin className="h-4 w-4" />
            </div>
            {selectedCoords ? (
              <span className="text-[13px] font-bold text-stone-700 font-mono">
                {selectedCoords.lat.toFixed(6)}, {selectedCoords.lng.toFixed(6)}
              </span>
            ) : (
              <span className="text-[13px] font-semibold text-stone-500 italic">Chưa chọn vị trí</span>
            )}
          </div>
        </div>

        <footer className="flex flex-row items-center gap-2 sm:gap-3 border-t border-stone-100 bg-stone-50/50 px-4 py-4 sm:px-8 sm:py-5 shrink-0">
          <Button variant="outline" className="flex-1 h-10 sm:h-12 rounded-full font-bold text-[13px] sm:text-base border-stone-200" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button onClick={handleConfirm} disabled={!selectedCoords || loading} className="flex-1 h-10 sm:h-12 rounded-full font-bold text-[13px] sm:text-base">
            Xác nhận
          </Button>
        </footer>
      </div>
    </div>
  );
}
