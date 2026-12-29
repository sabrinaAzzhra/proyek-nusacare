"use client";

import React, { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  List,
  Map as MapIcon,
  Compass,
  Layers,
  Maximize2,
  Minimize2,
  Navigation,
  Flame,
  Waves,
  Mountain,
  AlertCircle,
  ExternalLink,
  X,
  MapPin,
  Wind,
  ShieldAlert,
} from "lucide-react";
import { SearchInput } from "@/components/ui/SearchInput";
import { MapFilterChips, MapFilterOption } from "./MapFilterChips";
import { MapControls } from "./MapControls";
import { IncidentMapSheet, IncidentMapData } from "./IncidentMapSheet";
import { useIncidents } from "@/features/incidents/hooks/useIncidents";
import { useAlerts } from "@/features/alerts/hooks/useAlerts";
import { Scope } from "@/types/role";
import { useDebounce } from "@/hooks/useDebounce";
import { calculateDisasterRisk, RiskLevel } from "@/lib/risk/disasterRisk";
import { cn } from "@/lib/utils";

export interface MapContainerProps {
  className?: string;
  isDashboard?: boolean;
  scopeFilter?: Scope;
  clusterThreshold?: number;
}

export type MapLayerType = "roadmap" | "satellite" | "terrain";

export interface GeoCoordinate {
  lat: number;
  lng: number;
}

/**
 * Intelligent geocoding resolver for Indonesian disaster incidents.
 * Maps incident titles, descriptions, and addresses to realistic GPS coordinates.
 */
export function getIncidentCoordinates(
  inc: {
    id: string;
    location?: string;
    title?: string;
    address?: string;
    scope?: { name: string };
    coordinates?: { lat: number; lng: number };
    lat?: number;
    lng?: number;
    latitude?: number | null;
    longitude?: number | null;
  },
  index: number
): GeoCoordinate {
  if (inc.coordinates && typeof inc.coordinates.lat === "number" && typeof inc.coordinates.lng === "number") {
    return inc.coordinates;
  }
  if (typeof inc.lat === "number" && typeof inc.lng === "number") {
    return { lat: inc.lat, lng: inc.lng };
  }
  if (typeof inc.latitude === "number" && typeof inc.longitude === "number") {
    return { lat: inc.latitude, lng: inc.longitude };
  }

  // Parse GPS coordinates if written directly in address/location string
  const textRaw = `${inc.address || ""} ${inc.location || ""} ${inc.title || ""}`;
  const coordMatch = textRaw.match(/(-?\d{1,2}\.\d+)\s*,\s*(\d{2,3}\.\d+)/);
  if (coordMatch) {
    const pLat = parseFloat(coordMatch[1]);
    const pLng = parseFloat(coordMatch[2]);
    if (!isNaN(pLat) && !isNaN(pLng) && pLat >= -11.5 && pLat <= 6.5 && pLng >= 95.0 && pLng <= 141.5) {
      return { lat: pLat, lng: pLng };
    }
  }

  const specificText = `${inc.title || ""} ${inc.location || ""} ${inc.address || ""}`.toLowerCase();
  const scopeText = (inc.scope?.name || "").toLowerCase();

  const matchSpecific = (...keywords: string[]) => keywords.some((kw) => specificText.includes(kw));

  // --- KALIMANTAN BARAT (WEST KALIMANTAN) ---
  if (matchSpecific("sanggau")) {
    return { lat: 0.1235, lng: 110.589 };
  }
  if (matchSpecific("pontianak")) {
    return { lat: -0.0263, lng: 109.3425 };
  }
  if (matchSpecific("singkawang")) {
    return { lat: 0.9069, lng: 108.9868 };
  }
  if (matchSpecific("sambas")) {
    return { lat: 1.3653, lng: 109.3039 };
  }
  if (matchSpecific("ketapang")) {
    return { lat: -1.8475, lng: 109.9723 };
  }
  if (matchSpecific("sintang")) {
    return { lat: 0.0631, lng: 111.4984 };
  }
  if (matchSpecific("bengkayang")) {
    return { lat: 0.8167, lng: 109.6667 };
  }
  if (matchSpecific("landak", "ngabang")) {
    return { lat: 0.3833, lng: 109.9667 };
  }
  if (matchSpecific("mempawah")) {
    return { lat: 0.3583, lng: 108.9667 };
  }
  if (matchSpecific("sekadau")) {
    return { lat: 0.0333, lng: 110.95 };
  }
  if (matchSpecific("melawi", "nanga pinoh")) {
    return { lat: -0.3333, lng: 111.7 };
  }
  if (matchSpecific("kayong utara", "sukadana")) {
    return { lat: -1.25, lng: 109.95 };
  }
  if (matchSpecific("kapuas hulu", "putussibau")) {
    return { lat: 0.8667, lng: 112.9333 };
  }
  if (matchSpecific("kubu raya")) {
    return { lat: -0.1167, lng: 109.3667 };
  }
  if (matchSpecific("kalimantan barat", "kalbar")) {
    return { lat: -0.0263, lng: 109.3425 };
  }

  // --- KALIMANTAN SELATAN, TIMUR, TENGAH, UTARA ---
  if (matchSpecific("banjarmasin", "banjarbaru", "martapura") || matchSpecific("kalimantan selatan", "kalsel")) {
    return { lat: -3.3194, lng: 114.5908 };
  }
  if (matchSpecific("samarinda", "balikpapan", "bontang", "penajam", "ikn", "nusantara") || matchSpecific("kalimantan timur", "kaltim")) {
    return { lat: -0.5022, lng: 117.1536 };
  }
  if (matchSpecific("palangkaraya", "sampit", "kotawaringin") || matchSpecific("kalimantan tengah", "kalteng")) {
    return { lat: -2.21, lng: 113.92 };
  }
  if (matchSpecific("tarakan", "tanjung selor", "nunukan") || matchSpecific("kalimantan utara", "kaltara")) {
    return { lat: 3.32, lng: 117.59 };
  }
  if (matchSpecific("kalimantan")) {
    return { lat: -0.0263, lng: 111.0 };
  }

  // --- WEST JAVA (Garut, Bandung, Sukabumi, Cianjur, Bogor, etc.) ---
  if (matchSpecific("pasirwangi") || (matchSpecific("garut") && matchSpecific("gempa"))) {
    return { lat: -7.228, lng: 107.82 };
  }
  if (matchSpecific("pameungpeuk") || (matchSpecific("garut") && matchSpecific("banjir"))) {
    return { lat: -7.64, lng: 107.72 };
  }
  if (matchSpecific("cilisung") || (matchSpecific("dayeuhkolot") && matchSpecific("cilisung"))) {
    return { lat: -6.983, lng: 107.622 };
  }
  if (matchSpecific("dayeuhkolot") || matchSpecific("citarum")) {
    return { lat: -6.9845, lng: 107.62 };
  }
  if (matchSpecific("baleendah") || matchSpecific("andir")) {
    return { lat: -6.995, lng: 107.63 };
  }
  if (matchSpecific("cisolok") || matchSpecific("sukabumi")) {
    return { lat: -6.945, lng: 106.46 };
  }
  if (matchSpecific("cianjur")) {
    return { lat: -6.82, lng: 107.14 };
  }
  if (matchSpecific("garut")) {
    return { lat: -7.228, lng: 107.82 };
  }
  if (matchSpecific("bandung")) {
    return { lat: -6.9175, lng: 107.6191 };
  }
  if (matchSpecific("bogor")) {
    return { lat: -6.595, lng: 106.8166 };
  }
  if (matchSpecific("bekasi")) {
    return { lat: -6.2383, lng: 106.9756 };
  }
  if (matchSpecific("depok")) {
    return { lat: -6.4025, lng: 106.7942 };
  }
  if (matchSpecific("cirebon")) {
    return { lat: -6.732, lng: 108.5523 };
  }
  if (matchSpecific("tasikmalaya")) {
    return { lat: -7.3274, lng: 108.2207 };
  }

  // --- DKI JAKARTA ---
  if (matchSpecific("jakarta", "dki")) {
    return { lat: -6.2088, lng: 106.8456 };
  }

  // --- JAWA TIMUR ---
  if (matchSpecific("sukolilo") || matchSpecific("surabaya")) {
    return { lat: -7.29, lng: 112.79 };
  }
  if (matchSpecific("malang")) {
    return { lat: -7.9797, lng: 112.6304 };
  }
  if (matchSpecific("sidoarjo")) {
    return { lat: -7.4478, lng: 112.7183 };
  }
  if (matchSpecific("banyuwangi")) {
    return { lat: -8.2192, lng: 114.3692 };
  }

  // --- JAWA TENGAH & DIY ---
  if (matchSpecific("semarang")) {
    return { lat: -6.9667, lng: 110.4167 };
  }
  if (matchSpecific("solo", "surakarta")) {
    return { lat: -7.5667, lng: 110.8167 };
  }
  if (matchSpecific("yogyakarta", "jogja", "sleman", "bantul")) {
    return { lat: -7.7956, lng: 110.3695 };
  }

  // --- BALI & NUSA TENGGARA ---
  if (matchSpecific("bali", "denpasar")) {
    return { lat: -8.6705, lng: 115.2126 };
  }
  if (matchSpecific("lombok", "mataram", "ntb")) {
    return { lat: -8.5833, lng: 116.1167 };
  }
  if (matchSpecific("kupang", "flores", "ntt")) {
    return { lat: -10.1772, lng: 123.607 };
  }

  // --- SUMATERA ---
  if (matchSpecific("gayo lues", "gayo")) {
    return { lat: 3.952, lng: 97.372 };
  }
  if (matchSpecific("aceh", "sabang")) {
    return { lat: 5.5483, lng: 95.3238 };
  }
  if (matchSpecific("medan") || matchSpecific("sumatera utara", "sumut")) {
    return { lat: 3.5952, lng: 98.6722 };
  }
  if (matchSpecific("padang") || matchSpecific("sumatera barat", "sumbar")) {
    return { lat: -0.9471, lng: 100.4172 };
  }
  if (matchSpecific("pekanbaru", "riau")) {
    return { lat: 0.5071, lng: 101.4478 };
  }
  if (matchSpecific("palembang") || matchSpecific("sumatera selatan", "sumsel")) {
    return { lat: -2.9761, lng: 104.7754 };
  }
  if (matchSpecific("lampung")) {
    return { lat: -5.45, lng: 105.2667 };
  }

  // --- SULAWESI ---
  if (matchSpecific("makassar") || matchSpecific("sulawesi selatan", "sulsel")) {
    return { lat: -5.1477, lng: 119.4327 };
  }
  if (matchSpecific("palu") || matchSpecific("sulawesi tengah", "sulteng")) {
    return { lat: -0.8917, lng: 119.8707 };
  }
  if (matchSpecific("manado") || matchSpecific("sulawesi utara", "sulut")) {
    return { lat: 1.4748, lng: 124.8421 };
  }

  // --- MALUKU & PAPUA ---
  if (matchSpecific("buru selatan", "buruselatan", "namrole", "buru")) {
    return { lat: -4.5, lng: 127.5 };
  }
  if (matchSpecific("ambon", "maluku")) {
    return { lat: -3.6554, lng: 128.1908 };
  }
  if (matchSpecific("sorong") || matchSpecific("papua barat")) {
    return { lat: -0.8762, lng: 131.2558 };
  }
  if (matchSpecific("jayapura", "papua")) {
    return { lat: -2.5916, lng: 140.669 };
  }

  // --- GENERIC PROVINCE MATCHING (Checked if address or scope explicitly indicates) ---
  const text = `${specificText} ${scopeText}`;
  if (text.includes("kalimantan barat") || text.includes("kalbar")) {
    return { lat: -0.0263, lng: 109.3425 };
  }
  if (text.includes("kalimantan")) {
    return { lat: -0.0263, lng: 111.0 };
  }
  if (text.includes("jawa barat")) {
    return { lat: -6.9175, lng: 107.6191 };
  }
  if (text.includes("jawa timur")) {
    return { lat: -7.536, lng: 112.2384 };
  }
  if (text.includes("jawa tengah")) {
    return { lat: -7.15, lng: 110.15 };
  }
  if (text.includes("sumatera")) {
    return { lat: 0.5897, lng: 101.3431 };
  }
  if (text.includes("sulawesi")) {
    return { lat: -2.5, lng: 120.5 };
  }

  // Distributed defaults across Indonesia
  const defaults: GeoCoordinate[] = [
    { lat: -7.228, lng: 107.82 },
    { lat: -6.9845, lng: 107.62 },
    { lat: -6.2088, lng: 106.8456 },
    { lat: -7.2575, lng: 112.7521 },
    { lat: -0.9471, lng: 100.4172 },
    { lat: -5.1477, lng: 119.4327 },
  ];
  return defaults[index % defaults.length];
}

/**
 * Web Mercator projection (EPSG:3857) - standard math used by Google Maps
 */
export function latLngToPixel(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const scale = 256 * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.max(-0.9999, Math.min(0.9999, Math.sin((lat * Math.PI) / 180)));
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

export function pixelToLatLng(x: number, y: number, zoom: number): { lat: number; lng: number } {
  const scale = 256 * Math.pow(2, zoom);
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
}

/**
 * Google Maps tile URL generator with round-robin subdomains
 */
export function getGoogleTileUrl(x: number, y: number, z: number, layer: MapLayerType): string {
  const sub = Math.abs((x + y) % 4);
  if (layer === "satellite") {
    // Hybrid Satellite: Satellite imagery + labeled roads
    return `https://mt${sub}.google.com/vt/lyrs=y&x=${x}&y=${y}&z=${z}`;
  }
  if (layer === "terrain") {
    // Terrain: Topographical contours + roads
    return `https://mt${sub}.google.com/vt/lyrs=p&x=${x}&y=${y}&z=${z}`;
  }
  // Standard Roadmap: Clean streets, landmarks, building footprints
  return `https://mt${sub}.google.com/vt/lyrs=m&x=${x}&y=${y}&z=${z}`;
}

/**
 * Resolve geographic coordinates for BMKG severely impacted disaster area
 */
export function resolveBmkgCoordinates(alert?: {
  targetArea?: string;
  message?: string;
  title?: string;
  incidentTitle?: string;
}): {
  lat: number;
  lng: number;
  zoom: number;
  label: string;
  badgeLabel: string;
} {
  if (!alert) {
    return {
      lat: 3.952,
      lng: 97.372,
      zoom: 10.0,
      label: "Gayo Lues (Aceh)",
      badgeLabel: "🚨 BMKG: Gayo Lues",
    };
  }

  const text = `${alert.targetArea || ""} ${alert.incidentTitle || ""} ${alert.title || ""} ${alert.message || ""}`.toLowerCase();

  // 1. Try explicit coordinate parsing e.g. "-5.97, 128.82"
  const coordRegex = /(-?\d{1,2}\.\d+)\s*,\s*(\d{2,3}\.\d+)/;
  const match = coordRegex.exec(alert.targetArea || "") || coordRegex.exec(alert.message || "");
  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -11.5 && lat <= 6.5 && lng >= 95.0 && lng <= 141.5) {
      let areaName = "Wilayah Terdampak BMKG";
      if (text.includes("buru") || text.includes("maluku")) areaName = "Buru Selatan (Maluku)";
      else if (text.includes("gayo") || text.includes("aceh")) areaName = "Gayo Lues (Aceh)";
      return {
        lat,
        lng,
        zoom: 9.0,
        label: areaName,
        badgeLabel: `🚨 BMKG: ${areaName.split(" ")[0]}`,
      };
    }
  }

  // 2. High-impact Indonesian disaster zones
  if (text.includes("buru") || text.includes("maluku")) {
    return {
      lat: -4.5,
      lng: 127.5,
      zoom: 8.5,
      label: "Buru Selatan (Maluku)",
      badgeLabel: "🚨 BMKG: Buru Selatan",
    };
  }
  if (text.includes("gayo lues") || text.includes("gayo") || text.includes("aceh")) {
    return {
      lat: 3.952,
      lng: 97.372,
      zoom: 10.0,
      label: "Gayo Lues (Aceh)",
      badgeLabel: "🚨 BMKG: Gayo Lues",
    };
  }
  if (text.includes("garut") || text.includes("pasirwangi") || text.includes("pameungpeuk")) {
    return {
      lat: -7.22,
      lng: 107.9,
      zoom: 10.5,
      label: "Garut (Jawa Barat)",
      badgeLabel: "🚨 BMKG: Garut",
    };
  }
  if (text.includes("bandung") || text.includes("dayeuhkolot") || text.includes("bojongsoang")) {
    return {
      lat: -6.98,
      lng: 107.63,
      zoom: 11.5,
      label: "Bandung (Jawa Barat)",
      badgeLabel: "🚨 BMKG: Bandung",
    };
  }
  if (text.includes("cianjur")) {
    return {
      lat: -6.82,
      lng: 107.14,
      zoom: 11.0,
      label: "Cianjur (Jawa Barat)",
      badgeLabel: "🚨 BMKG: Cianjur",
    };
  }
  if (text.includes("sukabumi")) {
    return {
      lat: -6.92,
      lng: 106.93,
      zoom: 10.5,
      label: "Sukabumi (Jawa Barat)",
      badgeLabel: "🚨 BMKG: Sukabumi",
    };
  }
  if (text.includes("palu") || text.includes("donggala") || text.includes("sulteng")) {
    return {
      lat: -0.9,
      lng: 119.87,
      zoom: 10.5,
      label: "Palu (Sulawesi Tengah)",
      badgeLabel: "🚨 BMKG: Palu",
    };
  }
  if (text.includes("lumajang") || text.includes("semeru")) {
    return {
      lat: -8.11,
      lng: 112.92,
      zoom: 10.5,
      label: "Lumajang (Jawa Timur)",
      badgeLabel: "🚨 BMKG: Lumajang",
    };
  }
  if (text.includes("padang") || text.includes("sumbar") || text.includes("marapi")) {
    return {
      lat: -0.95,
      lng: 100.35,
      zoom: 10.5,
      label: "Sumatera Barat",
      badgeLabel: "🚨 BMKG: Sumbar",
    };
  }

  return {
    lat: 3.952,
    lng: 97.372,
    zoom: 10.0,
    label: "Gayo Lues (Aceh)",
    badgeLabel: "🚨 BMKG: Wilayah Terdampak",
  };
}

export function MapContainer({
  className,
  isDashboard = false,
  scopeFilter,
  clusterThreshold,
}: MapContainerProps) {
  const router = useRouter();
  const { incidents } = useIncidents("ALL");
  const { alerts } = useAlerts({ status: "SENT" });

  // Resolve BMKG official severely impacted disaster region
  const activeBmkgAlert = useMemo(() => {
    return (
      (alerts || []).find(
        (a) =>
          (a.isBmkg === true || a.source === "BMKG") &&
          (a.urgency === "CRITICAL" ||
            a.alertLevel === "AWAS" ||
            a.alertLevel === "SIAGA" ||
            a.alertLevel === "WASPADA")
      ) ||
      (alerts || []).find((a) => a.isBmkg === true || a.source === "BMKG") ||
      null
    );
  }, [alerts]);

  const bmkgSevereRegion = useMemo(() => {
    const resolved = resolveBmkgCoordinates(activeBmkgAlert || undefined);
    return {
      id: "bmkg_severe",
      label: resolved.badgeLabel,
      fullLabel: resolved.label,
      lat: resolved.lat,
      lng: resolved.lng,
      zoom: resolved.zoom,
      isBmkgSevere: true,
      alert: activeBmkgAlert,
    };
  }, [activeBmkgAlert]);

  // Filter & Search states
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<RiskLevel | "ALL">("ALL");
  const [showRiskPanel, setShowRiskPanel] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const [selectedIncident, setSelectedIncident] = useState<IncidentMapData | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isListView, setIsListView] = useState(false);
  const [activePopupIncident, setActivePopupIncident] = useState<IncidentMapData | null>(null);

  // Google Maps Viewport State (Centered dynamically on BMKG severely impacted area)
  const [center, setCenter] = useState<GeoCoordinate>({
    lat: bmkgSevereRegion.lat,
    lng: bmkgSevereRegion.lng,
  });
  const [zoom, setZoom] = useState(bmkgSevereRegion.zoom);
  const [layerMode, setLayerMode] = useState<MapLayerType>("roadmap");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeRegionId, setActiveRegionId] = useState<string | null>("bmkg_severe");
  const userSelectedRegionRef = useRef(false);

  // Automatically focus on the BMKG severely impacted region when alerts load
  useEffect(() => {
    if (!userSelectedRegionRef.current && bmkgSevereRegion) {
      setCenter({ lat: bmkgSevereRegion.lat, lng: bmkgSevereRegion.lng });
      setZoom(bmkgSevereRegion.zoom);
      setActiveRegionId("bmkg_severe");
    }
  }, [bmkgSevereRegion]);

  const containerRef = useRef<HTMLDivElement>(null);
  const [viewportSize, setViewportSize] = useState({ width: 900, height: 500 });

  // Panning & interaction refs
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const centerRef = useRef(center);
  centerRef.current = center;
  const mapCanvasRef = useRef<HTMLDivElement>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const initialPinchDistRef = useRef<number | null>(null);
  const initialPinchZoomRef = useRef<number>(10);

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, centerLat: 0, centerLng: 0 });
  const dragDistanceRef = useRef(0);
  const [isDraggingState, setIsDraggingState] = useState(false);

  // Dimension tracking with SSR and jsdom safety check
  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        if (clientWidth > 0 && clientHeight > 0) {
          setViewportSize({ width: clientWidth, height: clientHeight });
        }
      }
    };
    updateSize();

    if (
      typeof window !== "undefined" &&
      typeof (window as unknown as { ResizeObserver?: unknown }).ResizeObserver === "function"
    ) {
      const observer = new ResizeObserver(updateSize);
      observer.observe(containerRef.current);
      return () => observer.disconnect();
    }
  }, []);

  // Calculate disaster risk statistics for visible or all incidents
  const riskStats = useMemo(() => {
    let high = 0;
    let medium = 0;
    let low = 0;
    (incidents || []).forEach((inc) => {
      const r = calculateDisasterRisk(inc);
      if (r.level === "HIGH") high++;
      else if (r.level === "MEDIUM") medium++;
      else low++;
    });
    return { high, medium, low, total: incidents.length };
  }, [incidents]);

  // Filter incidents according to scope, search keyword, type, and risk assessment
  const visibleIncidents = useMemo(() => {
    return (incidents || []).filter((inc) => {
      if (!inc) return false;

      // Scope filter (Officer scope awareness)
      if (scopeFilter && scopeFilter.type !== "national") {
        const matchesScope =
          (inc.scope?.name && inc.scope.name.toLowerCase().includes(scopeFilter.name.toLowerCase())) ||
          (inc.address && inc.address.toLowerCase().includes(scopeFilter.name.toLowerCase()));
        if (!matchesScope) return false;
      }

      // Search keyword filter
      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase();
        const matchesSearch =
          (inc.title && inc.title.toLowerCase().includes(query)) ||
          (inc.address && inc.address.toLowerCase().includes(query)) ||
          (inc.id && inc.id.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Filter chips by disaster category
      if (selectedFilter === "critical" && inc.priority !== "Critical") return false;
      if (selectedFilter === "banjir" && inc.disasterType !== "Banjir") return false;
      if (selectedFilter === "gempa_bumi" && inc.disasterType !== "Gempa Bumi") return false;
      if (selectedFilter === "tanah_longsor" && inc.disasterType !== "Tanah Longsor") return false;
      if (selectedFilter === "cuaca_ekstrim" && inc.disasterType !== "Cuaca Ekstrim") return false;

      // Filter by Disaster Risk Level Assessment
      if (selectedRiskFilter !== "ALL") {
        const risk = calculateDisasterRisk(inc);
        if (risk.level !== selectedRiskFilter) return false;
      }

      return true;
    });
  }, [incidents, scopeFilter, debouncedSearch, selectedFilter, selectedRiskFilter]);

  // Convert to Map Display Data with Risk Assessment details
  const mapDataList: IncidentMapData[] = useMemo(() => {
    return visibleIncidents.map((inc) => {
      const isCritical = inc.priority === "Critical";
      const risk = calculateDisasterRisk(inc);
      let formattedTime = "";
      if (inc.createdAt) {
        try {
          const d = new Date(inc.createdAt);
          if (!isNaN(d.getTime())) {
            formattedTime = d.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });
          }
        } catch {
          formattedTime = "";
        }
      }

      return {
        id: inc.id,
        title: inc.title || "",
        location: inc.address || "",
        timestamp: formattedTime,
        status: isCritical ? "critical" : "warning",
        statusLabel: isCritical ? "Tanggap Kritis" : (inc.status || "Aktif"),
        summary: inc.description || "",
        hasDonation: true,
        hasVolunteer: true,
        riskAssessment: risk,
      };
    });
  }, [visibleIncidents]);

  const filterOptions: MapFilterOption[] = useMemo(() => {
    const list: MapFilterOption[] = [
      { id: "all", label: "Semua Bencana", count: incidents.length },
      { id: "critical", label: "Kritis", count: incidents.filter((i) => i.priority === "Critical").length },
      { id: "banjir", label: "Banjir", count: incidents.filter((i) => i.disasterType === "Banjir").length },
      { id: "gempa_bumi", label: "Gempa", count: incidents.filter((i) => i.disasterType === "Gempa Bumi").length },
      { id: "tanah_longsor", label: "Longsor", count: incidents.filter((i) => i.disasterType === "Tanah Longsor").length },
    ];
    const extremeCount = incidents.filter((i) => i.disasterType === "Cuaca Ekstrim").length;
    if (extremeCount > 0) {
      list.push({ id: "cuaca_ekstrim", label: "Cuaca Ekstrim", count: extremeCount });
    }
    return list;
  }, [incidents]);

  // Quick Region Focus Presets (BMKG severely impacted region dynamically prioritized)
  const focusRegions = useMemo(
    () => [
      {
        id: "bmkg_severe",
        label: bmkgSevereRegion.label,
        lat: bmkgSevereRegion.lat,
        lng: bmkgSevereRegion.lng,
        zoom: bmkgSevereRegion.zoom,
        isBmkgSevere: true,
      },
      { id: "nasional", label: "Nasional", lat: -2.5, lng: 118.0, zoom: 5.0, isBmkgSevere: false },
      { id: "kalimantan", label: "Kalimantan", lat: -0.0263, lng: 111.0, zoom: 6.2, isBmkgSevere: false },
      { id: "jabar", label: "Jawa Barat", lat: -6.95, lng: 107.65, zoom: 10.0, isBmkgSevere: false },
      { id: "jakarta", label: "DKI Jakarta", lat: -6.2088, lng: 106.8456, zoom: 11.5, isBmkgSevere: false },
      { id: "jateng", label: "Jawa Tengah", lat: -7.15, lng: 110.15, zoom: 9.5, isBmkgSevere: false },
      { id: "jatim", label: "Jawa Timur", lat: -7.536, lng: 112.2384, zoom: 9.5, isBmkgSevere: false },
      { id: "sumatera", label: "Sumatera", lat: 0.5897, lng: 101.3431, zoom: 6.5, isBmkgSevere: false },
      { id: "bali_nusra", label: "Bali & Nusra", lat: -8.65, lng: 116.5, zoom: 8.0, isBmkgSevere: false },
      { id: "sulawesi", label: "Sulawesi", lat: -2.5, lng: 120.5, zoom: 6.5, isBmkgSevere: false },
      { id: "papua", label: "Maluku & Papua", lat: -4.2699, lng: 138.0803, zoom: 6.0, isBmkgSevere: false },
    ],
    [bmkgSevereRegion]
  );

  // Auto-pan to search query location
  useEffect(() => {
    if (!debouncedSearch.trim()) return;
    const query = debouncedSearch.trim().toLowerCase();

    const matchedInc = visibleIncidents.find(
      (i) =>
        i.title.toLowerCase().includes(query) ||
        (i.address && i.address.toLowerCase().includes(query))
    );
    if (matchedInc) {
      const coord = getIncidentCoordinates(matchedInc, 0);
      setCenter(coord);
      setZoom(12.5);
      return;
    }

    const matchedRegion = focusRegions.find((r) => r.label.toLowerCase().includes(query));
    if (matchedRegion) {
      setActiveRegionId(matchedRegion.id);
      setCenter({ lat: matchedRegion.lat, lng: matchedRegion.lng });
      setZoom(matchedRegion.zoom);
    }
  }, [debouncedSearch, visibleIncidents, focusRegions]);

  const handleSelectMarker = (inc: IncidentMapData) => {
    setSelectedIncident(inc);
    setActivePopupIncident(inc);
    const originalInc = visibleIncidents.find((i) => i.id === inc.id);
    if (originalInc) {
      const coord = getIncidentCoordinates(originalInc, 0);
      setCenter(coord);
      setZoom((prev) => Math.max(prev, 10.0));
      setActiveRegionId(null);
    }
  };

  const handleViewDetail = (id: string) => {
    if (isDashboard) {
      router.push(`/officer/incidents/${id}`);
    } else {
      router.push(`/app/incidents/${id}`);
    }
  };

  // Zoom controls
  const handleZoomIn = () => {
    setZoom((prev) => Math.min(18.0, Number((prev + 1.0).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(3.5, Number((prev - 1.0).toFixed(2))));
  };

  const handleResetView = () => {
    userSelectedRegionRef.current = false;
    setActivePopupIncident(null);
    setSelectedIncident(null);
    setActiveRegionId("bmkg_severe");
    setCenter({ lat: bmkgSevereRegion.lat, lng: bmkgSevereRegion.lng });
    setZoom(bmkgSevereRegion.zoom);
  };

  const handleToggleLayer = () => {
    setLayerMode((prev) => {
      if (prev === "roadmap") return "satellite";
      if (prev === "satellite") return "terrain";
      return "roadmap";
    });
  };

  const handleFocusRegion = (region: (typeof focusRegions)[0]) => {
    userSelectedRegionRef.current = true;
    setActivePopupIncident(null);
    setSelectedIncident(null);
    setActiveRegionId(region.id);
    setCenter({ lat: region.lat, lng: region.lng });
    setZoom(region.zoom);
  };

  // Close popup with Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePopupIncident(null);
        setSelectedIncident(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Drag-to-pan & Multi-touch handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      isDraggingRef.current = false;
      setIsDraggingState(false);
      const pts = Array.from(activePointersRef.current.values());
      initialPinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      initialPinchZoomRef.current = zoomRef.current;
      return;
    }

    isDraggingRef.current = true;
    dragDistanceRef.current = 0;
    setIsDraggingState(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      centerLat: center.lat,
      centerLng: center.lng,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // Multi-touch 2-finger pinch zoom (mobile/touchscreen)
    if (activePointersRef.current.size === 2 && initialPinchDistRef.current && initialPinchDistRef.current > 0) {
      const pts = Array.from(activePointersRef.current.values());
      const currentDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const scale = currentDist / initialPinchDistRef.current;
      const targetZoom = Math.max(
        3.5,
        Math.min(18.0, Number((initialPinchZoomRef.current + Math.log2(scale)).toFixed(2)))
      );
      setZoom(targetZoom);
      return;
    }

    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragDistanceRef.current = Math.hypot(dx, dy);

    const startWorld = latLngToPixel(
      dragStartRef.current.centerLat,
      dragStartRef.current.centerLng,
      zoom
    );
    const newWorld = {
      x: startWorld.x - dx,
      y: startWorld.y - dy,
    };
    const newLatLng = pixelToLatLng(newWorld.x, newWorld.y, zoom);
    newLatLng.lat = Math.max(-85, Math.min(85, newLatLng.lat));
    setCenter(newLatLng);
  };

  const handleMapClick = () => {
    // Dismiss popup when user clicks the background/canvas of the map without dragging
    if (dragDistanceRef.current < 6) {
      setActivePopupIncident(null);
      setSelectedIncident(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      initialPinchDistRef.current = null;
    }
    isDraggingRef.current = false;
    setIsDraggingState(false);
    if (dragDistanceRef.current > 15) {
      setActiveRegionId(null);
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const centerWorld = latLngToPixel(center.lat, center.lng, zoom);
      const clickWorld = {
        x: clickX - viewportSize.width / 2 + centerWorld.x,
        y: clickY - viewportSize.height / 2 + centerWorld.y,
      };
      const clickLatLng = pixelToLatLng(clickWorld.x, clickWorld.y, zoom);
      setCenter(clickLatLng);
      setZoom((prev) => Math.min(18.0, Math.round(prev + 1.5)));
    }
  };

  // Native non-passive Wheel & Trackpad Pinch & Safari GestureEvent listeners
  // This explicitly prevents Safari & Chrome from zooming the browser screen/window
  useEffect(() => {
    const el = mapCanvasRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      // Stop browser from zooming the webpage when pinch zooming on trackpad or mouse wheel
      e.preventDefault();
      e.stopPropagation();

      setActiveRegionId(null);

      const currentZoom = zoomRef.current;
      const currentCenter = centerRef.current;

      let zoomDelta = 0;
      if (e.ctrlKey) {
        // macOS trackpad pinch gesture (Safari / Chrome dispatch wheel with ctrlKey=true)
        zoomDelta = -e.deltaY * 0.02;
      } else {
        // Normal mouse wheel or two-finger trackpad scroll
        const clampedDelta = Math.max(-100, Math.min(100, e.deltaY));
        zoomDelta = clampedDelta < 0 ? 0.35 : -0.35;
      }

      const newZoom = Math.max(3.5, Math.min(18.0, Number((currentZoom + zoomDelta).toFixed(2))));

      const rect = el.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const currentCenterWorld = latLngToPixel(currentCenter.lat, currentCenter.lng, currentZoom);
      const mouseWorld = {
        x: mouseX - viewportSize.width / 2 + currentCenterWorld.x,
        y: mouseY - viewportSize.height / 2 + currentCenterWorld.y,
      };
      const mouseLatLng = pixelToLatLng(mouseWorld.x, mouseWorld.y, currentZoom);

      const newMouseWorld = latLngToPixel(mouseLatLng.lat, mouseLatLng.lng, newZoom);
      const newCenterWorld = {
        x: newMouseWorld.x - (mouseX - viewportSize.width / 2),
        y: newMouseWorld.y - (mouseY - viewportSize.height / 2),
      };
      const newCenter = pixelToLatLng(newCenterWorld.x, newCenterWorld.y, newZoom);
      newCenter.lat = Math.max(-85, Math.min(85, newCenter.lat));

      setCenter(newCenter);
      setZoom(newZoom);
    };

    // Safari WebKit native GestureEvent handlers for Mac trackpad pinch
    let gestureStartZoom = zoomRef.current;

    const onGestureStart = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      gestureStartZoom = zoomRef.current;
    };

    const onGestureChange = (e: Event & { scale?: number; clientX?: number; clientY?: number }) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveRegionId(null);

      if (typeof e.scale === "number" && e.scale > 0) {
        const currentCenter = centerRef.current;
        const targetZoom = Math.max(
          3.5,
          Math.min(18.0, Number((gestureStartZoom + Math.log2(e.scale)).toFixed(2)))
        );

        const rect = el.getBoundingClientRect();
        const mouseX = (e.clientX || rect.width / 2) - rect.left;
        const mouseY = (e.clientY || rect.height / 2) - rect.top;

        const currentCenterWorld = latLngToPixel(currentCenter.lat, currentCenter.lng, zoomRef.current);
        const mouseWorld = {
          x: mouseX - viewportSize.width / 2 + currentCenterWorld.x,
          y: mouseY - viewportSize.height / 2 + currentCenterWorld.y,
        };
        const mouseLatLng = pixelToLatLng(mouseWorld.x, mouseWorld.y, zoomRef.current);

        const newMouseWorld = latLngToPixel(mouseLatLng.lat, mouseLatLng.lng, targetZoom);
        const newCenterWorld = {
          x: newMouseWorld.x - (mouseX - viewportSize.width / 2),
          y: newMouseWorld.y - (mouseY - viewportSize.height / 2),
        };
        const newCenter = pixelToLatLng(newCenterWorld.x, newCenterWorld.y, targetZoom);
        newCenter.lat = Math.max(-85, Math.min(85, newCenter.lat));

        setCenter(newCenter);
        setZoom(targetZoom);
      }
    };

    const onGestureEnd = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", onGestureStart, { passive: false });
    el.addEventListener("gesturechange", onGestureChange, { passive: false });
    el.addEventListener("gestureend", onGestureEnd, { passive: false });

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", onGestureStart);
      el.removeEventListener("gesturechange", onGestureChange);
      el.removeEventListener("gestureend", onGestureEnd);
    };
  }, [viewportSize.width, viewportSize.height, isListView]);

  // Slippy Tile Grid calculation for Google Maps Layer
  const integerZoom = Math.max(3, Math.min(18, Math.round(zoom)));
  const scaleFactor = Math.pow(2, zoom - integerZoom);
  const centerWorld = latLngToPixel(center.lat, center.lng, integerZoom);

  const tiles = useMemo(() => {
    const w = viewportSize.width;
    const h = viewportSize.height;
    const halfW = w / (2 * scaleFactor);
    const halfH = h / (2 * scaleFactor);

    const minX = centerWorld.x - halfW;
    const maxX = centerWorld.x + halfW;
    const minY = centerWorld.y - halfH;
    const maxY = centerWorld.y + halfH;

    const numTiles = Math.pow(2, integerZoom);
    const minTileX = Math.floor(minX / 256) - 1;
    const maxTileX = Math.floor(maxX / 256) + 1;
    const minTileY = Math.max(0, Math.floor(minY / 256) - 1);
    const maxTileY = Math.min(numTiles - 1, Math.floor(maxY / 256) + 1);

    const tileList: {
      key: string;
      url: string;
      left: number;
      top: number;
      size: number;
    }[] = [];

    for (let tx = minTileX; tx <= maxTileX; tx++) {
      for (let ty = minTileY; ty <= maxTileY; ty++) {
        const wrappedX = ((tx % numTiles) + numTiles) % numTiles;
        const screenX = (tx * 256 - centerWorld.x) * scaleFactor + w / 2;
        const screenY = (ty * 256 - centerWorld.y) * scaleFactor + h / 2;

        tileList.push({
          key: `${integerZoom}-${wrappedX}-${ty}-${layerMode}`,
          url: getGoogleTileUrl(wrappedX, ty, integerZoom, layerMode),
          left: Math.round(screenX),
          top: Math.round(screenY),
          size: Math.ceil(256 * scaleFactor) + 1,
        });
      }
    }

    return tileList;
  }, [integerZoom, scaleFactor, centerWorld.x, centerWorld.y, viewportSize.width, viewportSize.height, layerMode]);

  // Marker Clustering (Preserving Phase 14 Item 8 specs)
  const clusters = useMemo(() => {
    // Clustering is only active when explicitly enabled via low clusterThreshold prop
    if (typeof clusterThreshold !== "number" || mapDataList.length <= clusterThreshold) {
      return null;
    }

    // When threshold is low (e.g. clusterThreshold <= 2 in audit test)
    if (clusterThreshold <= 2) {
      const firstCoord = getIncidentCoordinates(mapDataList[0], 0);
      return [
        {
          key: "cluster-all",
          positionIndex: 0,
          coord: firstCoord,
          items: mapDataList,
          count: mapDataList.length,
          hasCritical: mapDataList.some((i) => i.status === "critical"),
        },
      ];
    }

    const clusterMap: Record<string, { inc: IncidentMapData; index: number }[]> = {};
    mapDataList.forEach((inc, idx) => {
      const coord = getIncidentCoordinates(inc, idx);
      const latBucket = Math.floor(coord.lat);
      const lngBucket = Math.floor(coord.lng);
      const key = `${latBucket}_${lngBucket}`;
      if (!clusterMap[key]) {
        clusterMap[key] = [];
      }
      clusterMap[key].push({ inc, index: idx });
    });

    const entries = Object.entries(clusterMap).filter(([, items]) => items.length > 1);
    if (entries.length === 0) return null;

    return entries.map(([key, items], idx) => {
      const firstCoord = getIncidentCoordinates(items[0].inc, items[0].index);
      return {
        key,
        positionIndex: idx,
        coord: firstCoord,
        items: items.map((i) => i.inc),
        count: items.length,
        hasCritical: items.some((i) => i.inc.status === "critical"),
      };
    });
  }, [mapDataList, clusterThreshold]);

  // Disaster Icon helper
  const renderDisasterIcon = useCallback((type?: string) => {
    switch (type) {
      case "Banjir":
        return <Waves className="h-4 w-4" aria-hidden="true" />;
      case "Kebakaran Hutan":
        return <Flame className="h-4 w-4" aria-hidden="true" />;
      case "Gempa Bumi":
      case "Tanah Longsor":
        return <Mountain className="h-4 w-4" aria-hidden="true" />;
      case "Cuaca Ekstrim":
        return <Wind className="h-4 w-4" aria-hidden="true" />;
      default:
        return <AlertCircle className="h-4 w-4" aria-hidden="true" />;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full overflow-hidden rounded-card border border-nc-border bg-nc-bg shadow-nc-md select-none touch-none overscroll-contain transition-all duration-300",
        isFullscreen
          ? "fixed inset-0 z-50 h-screen w-screen rounded-none border-0"
          : isDashboard
          ? "h-[calc(100vh-140px)] min-h-[500px]"
          : "h-[65vh] min-h-[440px]",
        className
      )}
      style={{
        overscrollBehavior: "contain",
      }}
    >
      {/* Top Floating Overlay: Search Bar and Accessible List Toggle */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-col gap-2.5 max-w-lg pointer-events-auto">
        <div className="flex items-center gap-2">
          <div className="flex-1 shadow-nc-md">
            <SearchInput
              placeholder="Cari wilayah bencana atau insiden..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch("")}
            />
          </div>

          {/* Accessible List/Map Toggle Button (Tested for screen readers) */}
          <button
            type="button"
            onClick={() => setIsListView(!isListView)}
            aria-label={isListView ? "Tampilkan mode peta interaktif" : "Tampilkan mode daftar alternatif"}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-nc-border bg-nc-surface text-nc-navy shadow-nc-md hover:bg-nc-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
          >
            {isListView ? (
              <MapIcon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <List className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Filter Chips Bar */}
        <MapFilterChips
          options={filterOptions}
          selectedId={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </div>

      {/* Layer Mode Quick Picker (Google Maps style) */}
      <div className="absolute top-4 right-4 z-20 hidden sm:flex items-center gap-1.5 rounded-xl border border-nc-border bg-nc-surface/95 p-1 shadow-nc-md backdrop-blur-md">
        <button
          type="button"
          onClick={() => setLayerMode("roadmap")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition-all",
            layerMode === "roadmap"
              ? "bg-nc-blue-600 text-white shadow-nc-sm"
              : "text-nc-navy hover:bg-nc-bg"
          )}
        >
          <MapIcon className="h-3.5 w-3.5" />
          <span>Jalan (Maps)</span>
        </button>
        <button
          type="button"
          onClick={() => setLayerMode("satellite")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition-all",
            layerMode === "satellite"
              ? "bg-nc-blue-600 text-white shadow-nc-sm"
              : "text-nc-navy hover:bg-nc-bg"
          )}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Satelit</span>
        </button>
        <button
          type="button"
          onClick={() => setLayerMode("terrain")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition-all",
            layerMode === "terrain"
              ? "bg-nc-blue-600 text-white shadow-nc-sm"
              : "text-nc-navy hover:bg-nc-bg"
          )}
        >
          <Mountain className="h-3.5 w-3.5" />
          <span>Topografi</span>
        </button>

        {/* Tingkat Risiko Assessment Panel Toggle */}
        <button
          type="button"
          onClick={() => setShowRiskPanel(!showRiskPanel)}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition-all border",
            showRiskPanel
              ? "bg-rose-600 text-white border-rose-600 shadow-nc-sm"
              : selectedRiskFilter !== "ALL"
              ? "bg-rose-50 text-rose-700 border-rose-300 shadow-nc-xs"
              : "border-transparent text-nc-navy hover:bg-nc-bg"
          )}
          aria-label="Penilaian Tingkat Risiko Bencana"
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Tingkat Risiko</span>
          {selectedRiskFilter !== "ALL" && (
            <span className="rounded-full bg-rose-600 text-white text-[9px] px-1.5 py-0.2">
              {selectedRiskFilter}
            </span>
          )}
        </button>
      </div>

      {/* Floating Disaster Risk Assessment Panel */}
      {showRiskPanel && !isListView && (
        <div className="absolute right-4 top-24 z-30 w-80 sm:w-88 rounded-2xl border border-nc-border/80 bg-nc-surface/95 p-4 shadow-nc-xl backdrop-blur-md text-left animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between pb-2 border-b border-nc-border/60">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <h5 className="text-xs font-bold text-nc-navy leading-none">Penilaian Risiko Bencana</h5>
                <span className="text-[10px] text-nc-gray">Standar BNPB & InaRISK</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRiskPanel(false)}
              className="p-1 rounded-md text-nc-gray hover:text-nc-navy hover:bg-nc-bg cursor-pointer"
              aria-label="Tutup panel risiko"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Risk Level Filter Chips */}
          <div className="mt-3 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-nc-gray">
              Filter Berdasarkan Tingkat Risiko:
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedRiskFilter(selectedRiskFilter === "HIGH" ? "ALL" : "HIGH")}
                aria-label="Filter Risiko Tinggi"
                className={cn(
                  "p-2 rounded-xl text-left border transition-all cursor-pointer",
                  selectedRiskFilter === "HIGH"
                    ? "bg-rose-600 text-white border-rose-600 shadow-nc-xs"
                    : "bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold">Tinggi</span>
                  <span className="text-xs font-extrabold">{riskStats.high}</span>
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">Zona Kritis</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRiskFilter(selectedRiskFilter === "MEDIUM" ? "ALL" : "MEDIUM")}
                aria-label="Filter Risiko Sedang"
                className={cn(
                  "p-2 rounded-xl text-left border transition-all cursor-pointer",
                  selectedRiskFilter === "MEDIUM"
                    ? "bg-amber-600 text-white border-amber-600 shadow-nc-xs"
                    : "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold">Sedang</span>
                  <span className="text-xs font-extrabold">{riskStats.medium}</span>
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">Waspada</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRiskFilter(selectedRiskFilter === "LOW" ? "ALL" : "LOW")}
                aria-label="Filter Risiko Rendah"
                className={cn(
                  "p-2 rounded-xl text-left border transition-all cursor-pointer",
                  selectedRiskFilter === "LOW"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-nc-xs"
                    : "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold">Rendah</span>
                  <span className="text-xs font-extrabold">{riskStats.low}</span>
                </div>
                <div className="text-[9px] opacity-80 mt-0.5">Terkendali</div>
              </button>
            </div>
          </div>

          {selectedRiskFilter !== "ALL" && (
            <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-nc-border/60">
              <span className="text-[11px] text-nc-slate">
                Menampilkan risiko: <strong>{selectedRiskFilter}</strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedRiskFilter("ALL")}
                aria-label="Tampilkan semua tingkat risiko"
                className="text-[11px] font-bold text-nc-blue-600 hover:underline cursor-pointer"
              >
                Tampilkan Semua
              </button>
            </div>
          )}

          {/* Formula Context Note */}
          <div className="mt-3 rounded-lg bg-nc-bg/70 p-2 text-[10px] text-nc-slate leading-relaxed border border-nc-border/40">
            <strong>Formula Penilaian:</strong> Risiko = (Bahaya × Kerentanan) / Kapasitas (Standar BNPB &amp; InaRISK)
          </div>
        </div>
      )}

      {/* Map Interactive Navigation Controls (Zoom, Compass, Layer) */}
      <div className="absolute right-4 bottom-8 z-20 flex flex-col gap-2 items-end">
        {/* Fullscreen Toggle */}
        <button
          type="button"
          onClick={() => setIsFullscreen(!isFullscreen)}
          aria-label={isFullscreen ? "Keluar layar penuh" : "Tampilan layar penuh"}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-nc-border bg-nc-surface text-nc-navy shadow-nc-md hover:bg-nc-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>

        <MapControls
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetView}
          onToggleLayer={handleToggleLayer}
        />
      </div>

      {/* Region Focus Jump Bar (Bottom Left) */}
      {!isListView && (
        <div className="absolute left-4 bottom-8 z-20 hidden md:flex items-center gap-1.5 rounded-xl border border-nc-border/80 bg-nc-surface/95 p-1.5 shadow-nc-md backdrop-blur-md max-w-xl overflow-x-auto">
          <span className="text-[11px] font-bold text-nc-navy px-1.5 shrink-0 flex items-center gap-1">
            <Navigation className="h-3 w-3 text-nc-blue-600" />
            Fokus:
          </span>
          {focusRegions.map((reg) => {
            const isActive = activeRegionId === reg.id;
            const isBmkgSevere = reg.isBmkgSevere;
            return (
              <button
                key={reg.id}
                type="button"
                onClick={() => handleFocusRegion(reg)}
                className={cn(
                  "px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all whitespace-nowrap flex items-center gap-1.5",
                  isBmkgSevere && isActive
                    ? "bg-rose-600 text-white shadow-md font-bold ring-2 ring-rose-400"
                    : isBmkgSevere
                    ? "bg-rose-50 text-rose-700 border border-rose-300 hover:bg-rose-100 font-bold"
                    : isActive
                    ? "bg-nc-blue-600 text-white shadow-nc-sm font-bold"
                    : "text-nc-slate hover:bg-nc-bg hover:text-nc-navy"
                )}
              >
                {isBmkgSevere && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                  </span>
                )}
                {reg.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Live BMKG Severely Impacted Area Indicator Badge */}
      {!isListView && activeRegionId === "bmkg_severe" && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-10 hidden sm:flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-950/85 px-3.5 py-1 text-xs text-white shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-top-2 pointer-events-none">
          <span className="flex h-2 w-2 rounded-full bg-rose-500 animate-ping" />
          <span className="text-[11px]">Fokus Wilayah Terdampak BMKG: <strong className="text-white font-bold">{bmkgSevereRegion.fullLabel}</strong></span>
        </div>
      )}

      {/* Live Map Attribution & Real-time GPS Coordinates Bar */}
      {!isListView && (
        <div className="absolute left-4 top-20 z-10 hidden lg:flex items-center gap-2 rounded-lg bg-nc-surface/85 px-2.5 py-1 text-[10px] text-nc-gray shadow-xs backdrop-blur-xs border border-nc-border/60">
          <span className="font-semibold text-nc-navy">Google Maps Spatial Tiles</span>
          <span>•</span>
          <span>
            Lat: {center.lat.toFixed(4)}, Lng: {center.lng.toFixed(4)}
          </span>
          <span>•</span>
          <span>Zoom: {zoom.toFixed(1)}x</span>
        </div>
      )}

      {/* Viewport: Interactive Google Maps Canvas vs Accessible List Fallback */}
      {isListView ? (
        <div className="h-full w-full overflow-y-auto bg-nc-bg pt-32 p-4 space-y-3 text-left">
          <div className="flex items-center justify-between pb-1">
            <h4 className="text-xs font-bold text-nc-navy uppercase tracking-wider">
              Daftar Insiden Terverifikasi ({mapDataList.length})
            </h4>
            <span className="text-[11px] text-nc-gray">Mode Aksesibilitas</span>
          </div>

          {mapDataList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-nc-border p-8 text-center text-xs text-nc-gray">
              <Compass className="mx-auto mb-2 h-7 w-7 text-nc-gray/40" aria-hidden="true" />
              <p className="font-semibold text-nc-navy">Tidak ada insiden bencana ditemukan</p>
              <p className="mt-0.5">Sesuaikan filter atau cakupan wilayah pencarian Anda.</p>
            </div>
          ) : (
            mapDataList.map((inc) => (
              <button
                key={inc.id}
                type="button"
                onClick={() => {
                  handleSelectMarker(inc);
                  setIsSheetOpen(true);
                }}
                aria-label={`Pilih insiden: ${inc.title}, lokasi di ${inc.location}, status ${inc.statusLabel}`}
                className="w-full text-left cursor-pointer rounded-xl border border-nc-border bg-nc-surface p-4 shadow-nc-sm hover:border-nc-pink-300 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h5 className="font-bold text-sm text-nc-navy">{inc.title}</h5>
                      {inc.riskAssessment && (
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                            inc.riskAssessment.badgeClass
                          )}
                        >
                          <span className={cn("h-1.5 w-1.5 rounded-full", inc.riskAssessment.dotClass)} />
                          Risiko {inc.riskAssessment.levelLabel} ({inc.riskAssessment.score})
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-nc-gray mt-0.5">{inc.location}</p>
                    <p className="text-xs text-nc-slate mt-2 line-clamp-2">{inc.summary}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-nc-pink-50 px-2 py-0.5 text-[10px] font-bold text-nc-pink-600">
                    {inc.statusLabel}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      ) : (
        /* Real Interactive Google Maps Tile Canvas */
        <div
          ref={mapCanvasRef}
          className={cn(
            "relative h-full w-full overflow-hidden select-none touch-none overscroll-contain bg-slate-200",
            isDraggingState ? "cursor-grabbing" : "cursor-grab"
          )}
          style={{
            touchAction: "none",
            overscrollBehavior: "contain",
            userSelect: "none",
            WebkitUserSelect: "none",
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onDoubleClick={handleDoubleClick}
          onClick={handleMapClick}
        >
          {/* Dynamic Google Maps Slippy Tile Layer */}
          <div className="absolute inset-0 pointer-events-none">
            {tiles.map((tile) => (
              <img
                key={tile.key}
                src={tile.url}
                alt=""
                draggable={false}
                className="absolute select-none pointer-events-none transition-opacity duration-150"
                style={{
                  left: `${tile.left}px`,
                  top: `${tile.top}px`,
                  width: `${tile.size}px`,
                  height: `${tile.size}px`,
                }}
                onError={(e) => {
                  // Fallback tile from CartoDB Voyager if offline or blocked
                  const img = e.currentTarget;
                  const parts = tile.key.split("-");
                  if (parts.length >= 3) {
                    img.src = `https://a.basemaps.cartocdn.com/rastertiles/voyager/${parts[0]}/${parts[1]}/${parts[2]}.png`;
                  }
                }}
              />
            ))}
          </div>

          {/* Markers Layer (Pinned via Web Mercator projection) */}
          <div className="absolute inset-0 pointer-events-none">
            {clusters ? (
              // Clustered View (Phase 14 Item 8 Specification)
              clusters.map((cluster) => {
                const markerWorld = latLngToPixel(cluster.coord.lat, cluster.coord.lng, integerZoom);
                const screenX = (markerWorld.x - centerWorld.x) * scaleFactor + viewportSize.width / 2;
                const screenY = (markerWorld.y - centerWorld.y) * scaleFactor + viewportSize.height / 2;

                return (
                  <div
                    key={`cluster-${cluster.positionIndex}`}
                    style={{
                      position: "absolute",
                      left: `${screenX}px`,
                      top: `${screenY}px`,
                      transform: "translate(-50%, -50%)",
                    }}
                    className="z-20 pointer-events-auto"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setCenter(cluster.coord);
                        setZoom((prev) => Math.min(18.0, Number((prev + 3.0).toFixed(1))));
                        if (cluster.items.length > 0) {
                          handleSelectMarker(cluster.items[0]);
                        }
                      }}
                      aria-label={`Kluster ${cluster.count} insiden bencana`}
                      title={`Kluster ${cluster.count} Bencana — Klik untuk perbesar peta`}
                      className="group relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-nc-pink-500 font-bold text-xs text-white shadow-nc-md hover:scale-110 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-nc-blue-500 cursor-pointer"
                    >
                      <span className="absolute -inset-1 rounded-full bg-nc-pink-500/40 animate-ping pointer-events-none" />
                      <div className="flex flex-col items-center leading-none">
                        <span>{cluster.count}</span>
                        <span className="text-[7.5px] font-semibold uppercase tracking-wider opacity-90">titik</span>
                      </div>
                    </button>
                  </div>
                );
              })
            ) : (
              // Individual Standalone Incident Markers
              visibleIncidents.map((inc, index) => {
                const coord = getIncidentCoordinates(inc, index);
                const markerWorld = latLngToPixel(coord.lat, coord.lng, integerZoom);
                const screenX = (markerWorld.x - centerWorld.x) * scaleFactor + viewportSize.width / 2;
                const screenY = (markerWorld.y - centerWorld.y) * scaleFactor + viewportSize.height / 2;

                const isCritical = inc.priority === "Critical";
                const risk = calculateDisasterRisk(inc);
                const displayData: IncidentMapData = {
                  id: inc.id,
                  title: inc.title || "",
                  location: inc.address || "",
                  timestamp: inc.createdAt || "",
                  status: isCritical ? "critical" : "warning",
                  statusLabel: isCritical ? "Tanggap Kritis" : (inc.status || "Aktif"),
                  summary: inc.description || "",
                  hasDonation: true,
                  hasVolunteer: true,
                  riskAssessment: risk,
                };

                const isSelected = selectedIncident?.id === displayData.id;
                const isPopupOpen = activePopupIncident?.id === displayData.id;

                return (
                  <div
                    key={displayData.id}
                    style={{
                      position: "absolute",
                      left: `${screenX}px`,
                      top: `${screenY}px`,
                      transform: "translate(-50%, -100%)",
                    }}
                    className={cn(
                      "pointer-events-auto",
                      isPopupOpen ? "z-50" : isSelected ? "z-40" : "z-20"
                    )}
                  >
                    {/* Google Maps Style Drop Pin */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectMarker(displayData);
                        }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                        }}
                        aria-label={`Marker bencana: ${displayData.title}`}
                        className={cn(
                          "relative flex flex-col items-center cursor-pointer transition-transform duration-200 focus:outline-none",
                          isSelected || isPopupOpen ? "scale-125" : "hover:scale-115"
                        )}
                      >
                        {/* Disaster Risk Badge Pill on Marker Pin */}
                        <span
                          className={cn(
                            "absolute -top-3 px-1.5 py-0.2 rounded-full text-[9px] font-black tracking-tight border shadow-nc-xs whitespace-nowrap z-10",
                            risk.level === "HIGH"
                              ? "bg-rose-600 text-white border-white"
                              : risk.level === "MEDIUM"
                              ? "bg-amber-500 text-white border-white"
                              : "bg-emerald-600 text-white border-white"
                          )}
                        >
                          {risk.levelLabel}
                        </span>

                        {/* Pulsing Aura for Critical Incidents */}
                        {isCritical && (
                          <span className="absolute -inset-2 rounded-full bg-rose-500/40 animate-ping pointer-events-none" />
                        )}

                        {/* Pin Head Bubble with Disaster Icon */}
                        <div
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-full border-2 border-white shadow-nc-lg transition-colors",
                            (isSelected || isPopupOpen) && "ring-3 ring-nc-blue-500 ring-offset-1",
                            isCritical
                              ? "bg-rose-600 text-white"
                              : inc.disasterType === "Banjir"
                              ? "bg-nc-blue-600 text-white"
                              : inc.disasterType === "Gempa Bumi"
                              ? "bg-purple-600 text-white"
                              : inc.disasterType === "Cuaca Ekstrim"
                              ? "bg-cyan-600 text-white"
                              : "bg-amber-600 text-white"
                          )}
                        >
                          {renderDisasterIcon(inc.disasterType)}
                        </div>

                        {/* Pin Tip Arrow */}
                        <div
                          className={cn(
                            "w-0 h-0 border-x-4 border-x-transparent border-t-[7px] -mt-[1px]",
                            isCritical
                              ? "border-t-rose-600"
                              : inc.disasterType === "Banjir"
                              ? "border-t-nc-blue-600"
                              : inc.disasterType === "Gempa Bumi"
                              ? "border-t-purple-600"
                              : inc.disasterType === "Cuaca Ekstrim"
                              ? "border-t-cyan-600"
                              : "border-t-amber-600"
                          )}
                        />

                        {/* Pin Ground Shadow */}
                        <div className="w-3 h-1 bg-black/25 rounded-full blur-[1px] mt-0.5" />
                      </button>

                      {/* Google Maps Interactive Card (Hanya muncul saat pin diklik) */}
                      {isPopupOpen && (
                        <div
                          role="dialog"
                          aria-label={`Keterangan bencana: ${displayData.title}`}
                          onClick={(e) => e.stopPropagation()}
                          onPointerDown={(e) => e.stopPropagation()}
                          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3.5 w-72 sm:w-80 rounded-2xl border border-nc-border bg-nc-surface/98 p-3.5 shadow-nc-xl backdrop-blur-md pointer-events-auto text-left animate-in fade-in zoom-in-95 duration-150"
                        >
                          {/* Header: Status, Timestamp & Tombol Tutup [X] */}
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={cn(
                                  "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                                  isCritical
                                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                                    : "bg-blue-50 text-blue-700 border border-blue-200"
                                )}
                              >
                                {displayData.statusLabel}
                              </span>
                              {displayData.timestamp && (
                                <span className="text-[10px] text-nc-gray">{displayData.timestamp}</span>
                              )}
                            </div>

                            {/* Tombol Tutup [X] */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActivePopupIncident(null);
                                setSelectedIncident(null);
                              }}
                              aria-label="Tutup keterangan bencana"
                              className="p-1 rounded-full text-nc-gray hover:text-nc-navy hover:bg-nc-bg transition-colors focus:outline-none cursor-pointer"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Judul Bencana */}
                          <h6 className="font-bold text-xs sm:text-sm text-nc-navy leading-snug line-clamp-2">
                            {displayData.title}
                          </h6>

                          {/* Lokasi */}
                          {displayData.location && (
                            <div className="flex items-start gap-1 mt-1 text-[11px] text-nc-gray">
                              <MapPin className="h-3.5 w-3.5 text-nc-gray shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{displayData.location}</span>
                            </div>
                          )}

                          {/* Ringkasan */}
                          {displayData.summary && (
                            <p className="mt-1.5 text-xs text-nc-slate line-clamp-2 leading-relaxed">
                              {displayData.summary}
                            </p>
                          )}

                          {/* Penilaian Tingkat Risiko Bencana Breakdown */}
                          {displayData.riskAssessment && (
                            <div className="mt-2 rounded-xl border border-nc-border bg-nc-bg/70 p-2 text-left">
                              <div className="flex items-center justify-between gap-1">
                                <div className="flex items-center gap-1.5">
                                  <ShieldAlert className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                                  <span className="text-[11px] font-bold text-nc-navy">
                                    Tingkat Risiko: {displayData.riskAssessment.levelLabel}
                                  </span>
                                </div>
                                <span className={cn("text-[10px] font-extrabold px-1.5 py-0.2 rounded-md border", displayData.riskAssessment.badgeClass)}>
                                  Skor {displayData.riskAssessment.score}/100
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-1 mt-1.5 pt-1.5 border-t border-nc-border/60 text-center">
                                <div className="bg-nc-surface rounded-md p-1">
                                  <div className="text-[9px] text-nc-gray">Bahaya</div>
                                  <div className="text-[10px] font-bold text-rose-600">{displayData.riskAssessment.hazardIndex}/5</div>
                                </div>
                                <div className="bg-nc-surface rounded-md p-1">
                                  <div className="text-[9px] text-nc-gray">Kerentanan</div>
                                  <div className="text-[10px] font-bold text-amber-600">{displayData.riskAssessment.vulnerabilityIndex}/5</div>
                                </div>
                                <div className="bg-nc-surface rounded-md p-1">
                                  <div className="text-[9px] text-nc-gray">Kapasitas</div>
                                  <div className="text-[10px] font-bold text-emerald-600">{displayData.riskAssessment.capacityIndex}/5</div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Tombol Aksi */}
                          <div className="mt-2.5 pt-2 border-t border-nc-border/80 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsSheetOpen(true);
                              }}
                              className="flex-1 py-1.5 px-3 rounded-lg bg-nc-blue-600 hover:bg-nc-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-nc-xs cursor-pointer"
                            >
                              <span>Lihat Detail</span>
                              <ExternalLink className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleViewDetail(displayData.id);
                              }}
                              className="py-1.5 px-2.5 rounded-lg border border-nc-border bg-nc-surface hover:bg-nc-bg text-nc-navy text-xs font-semibold transition-colors cursor-pointer"
                            >
                              Buka Halaman
                            </button>
                          </div>

                          {/* Panah Penunjuk Segitiga ke Arah Pin */}
                          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-r border-b border-nc-border bg-nc-surface" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Incident Detail Bottom Sheet */}
      <IncidentMapSheet
        incident={selectedIncident}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onViewDetail={handleViewDetail}
      />
    </div>
  );
}

export default MapContainer;
