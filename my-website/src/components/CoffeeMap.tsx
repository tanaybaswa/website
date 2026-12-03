"use client";

import "maplibre-gl/dist/maplibre-gl.css";

/** Main Imports */
import React, { useEffect, useRef, useState } from "react";
import type {
  FilterSpecification,
  GeoJSONSource,
  LngLatLike,
  Map as MapLibreMap,
  Popup,
} from "maplibre-gl";

/** Utils */
import { formatPlace, formatVisit, type PinnedSpot } from "@/lib/coffee";

/** Fonts */
import { GeistPixelLine } from "geist/font/pixel";

type MapLibre = typeof import("maplibre-gl");

/** Free vector tiles with no API key or usage limits: https://openfreemap.org */
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";
const INK = "#212121";
/** Spots closer than this merge into a numbered cluster until you zoom past it. */
const CLUSTER_MAX_ZOOM = 12;
/** How far in to fly when a spot is picked. */
const SPOT_ZOOM = 14;
/** Where the globe faces before any spots are added. */
const WORLD = { center: [10, 25] as LngLatLike, zoom: 1.3 };

type Props = {
  spots: PinnedSpot[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export default function CoffeeMap({ spots, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const libRef = useRef<MapLibre | null>(null);
  const popupRef = useRef<Popup | null>(null);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Build the map once. MapLibre touches `window`, so it is loaded on the client only.
  useEffect(() => {
    let cancelled = false;
    let map: MapLibreMap | null = null;

    import("maplibre-gl")
      .then((maplibre) => {
        if (cancelled || !containerRef.current) return;
        libRef.current = maplibre;

        // Once bundled, MapLibre can't find its worker next to itself, so point at it.
        maplibre.setWorkerUrl(
          new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
        );

        // With a mouse, the wheel zooms the map like Google Maps. On phones the map
        // fills the screen, so one finger keeps scrolling the page and two fingers
        // move the map; otherwise there'd be no way to scroll past it.
        const touchScreen = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

        map = new maplibre.Map({
          container: containerRef.current,
          style: STYLE_URL,
          ...WORLD,
          cooperativeGestures: touchScreen,
          dragRotate: false,
          pitchWithRotate: false,
          attributionControl: { compact: true },
        });
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "top-right");

        const m = map;
        m.on("style.load", () => m.setProjection({ type: "globe" }));
        m.on("load", () => {
          if (cancelled) return;
          // Frame after the globe is on, since it changes how much a zoom level shows.
          showAll(m, maplibre, spots, false);
          addSpotLayers(m, spots);
          bindInteractions(m, (id) => onSelectRef.current(id));
          setStatus("ready");
        });
      })
      .catch((error) => {
        console.error("Coffee map failed to load", error);
        if (!cancelled) setStatus("failed");
      });

    return () => {
      cancelled = true;
      popupRef.current = null;
      mapRef.current = null;
      map?.remove();
    };
  }, [spots]);

  // Reflect the selection: highlight the pin, fly to it, and open its card.
  useEffect(() => {
    const map = mapRef.current;
    const maplibre = libRef.current;
    if (status !== "ready" || !map || !maplibre) return;

    map.setFilter("spot-halo", selectedFilter(selectedId));
    map.setPaintProperty("spots", "circle-radius", [
      "case", ["==", ["get", "id"], selectedId ?? ""], 8, 6,
    ]);

    // Clear the ref first so the old popup's close handler knows it was replaced.
    const previous = popupRef.current;
    popupRef.current = null;
    previous?.remove();

    const spot = selectedId ? spots.find((s) => s.id === selectedId) : undefined;
    if (!spot) return;

    map.flyTo({
      center: [spot.lng, spot.lat],
      zoom: Math.max(map.getZoom(), SPOT_ZOOM),
      speed: 1.4,
    });

    const popup = new maplibre.Popup({
      offset: 14,
      closeOnClick: false,
      maxWidth: "280px",
      className: "coffee-popup",
    })
      .setLngLat([spot.lng, spot.lat])
      .setDOMContent(popupContent(spot))
      .addTo(map);

    popup.on("close", () => {
      if (popupRef.current !== popup) return;
      popupRef.current = null;
      onSelectRef.current(null);
    });
    popupRef.current = popup;
  }, [status, selectedId, spots]);

  const handleShowAll = () => {
    const map = mapRef.current;
    const maplibre = libRef.current;
    onSelect(null);
    if (map && maplibre) showAll(map, maplibre, spots, true);
  };

  return (
    <div className="relative h-[380px] sm:h-[460px] overflow-hidden rounded-lg border border-[#212121]/10 bg-[#fafafa]">
      {/* Sized with h-full, not absolute: MapLibre's CSS forces position: relative on it */}
      <div ref={containerRef} className="coffee-map h-full w-full" />

      {status === "ready" && spots.length > 1 && (
        <button
          type="button"
          onClick={handleShowAll}
          className="absolute left-3 top-3 z-10 rounded-md border border-[#212121]/15 bg-white/90 px-3 py-1.5 text-xs font-light tracking-wide text-[#212121] backdrop-blur transition-opacity hover:opacity-70"
        >
          Show all
        </button>
      )}

      {status !== "ready" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
          <p className="text-sm font-light tracking-wide text-[#212121]/50">
            {status === "loading"
              ? "Loading map..."
              : "The map couldn't load here. Every spot is still listed below."}
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Frames every spot. Spots within one region get a normal fit; spots spread
 * across the world get the whole globe, turned to face the middle of them.
 */
function showAll(map: MapLibreMap, maplibre: MapLibre, spots: PinnedSpot[], animate: boolean) {
  if (spots.length === 0) {
    map.easeTo({ center: WORLD.center, zoom: globeZoom(map, 25), animate });
    return;
  }
  if (spots.length === 1) {
    map.easeTo({ center: [spots[0].lng, spots[0].lat], zoom: CLUSTER_MAX_ZOOM, animate });
    return;
  }

  const bounds = new maplibre.LngLatBounds();
  for (const spot of spots) bounds.extend([spot.lng, spot.lat]);
  const regional =
    bounds.getEast() - bounds.getWest() < 90 && bounds.getNorth() - bounds.getSouth() < 50;

  if (regional) {
    map.fitBounds(bounds, { padding: 64, maxZoom: CLUSTER_MAX_ZOOM, animate });
    return;
  }

  const [lng, lat] = sphericalCenter(spots);
  map.easeTo({ center: [lng, lat], zoom: globeZoom(map, lat), animate });
}

/** The point on the globe closest to all spots, so the side they're on faces you. */
function sphericalCenter(spots: PinnedSpot[]): [number, number] {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const { lat, lng } of spots) {
    const phi = (lat * Math.PI) / 180;
    const lambda = (lng * Math.PI) / 180;
    x += Math.cos(phi) * Math.cos(lambda);
    y += Math.cos(phi) * Math.sin(lambda);
    z += Math.sin(phi);
  }
  const lng = (Math.atan2(y, x) * 180) / Math.PI;
  const lat = (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI;
  return [lng, Math.max(-60, Math.min(60, lat))];
}

/**
 * Zoom at which the globe fills most of the box. MapLibre grows the globe by
 * 1/cos(latitude) of the center so it matches the flat map's scale there;
 * 335px is its measured width at zoom 1.3 looking at 25°N.
 */
function globeZoom(map: MapLibreMap, lat: number): number {
  const box = map.getContainer();
  const target = 0.85 * Math.min(box.clientWidth, box.clientHeight);
  const latScale = Math.cos((lat * Math.PI) / 180) / Math.cos((25 * Math.PI) / 180);
  return 1.3 + Math.log2((target / 335) * latScale);
}

function selectedFilter(id: string | null): FilterSpecification {
  return ["all", ["!", ["has", "point_count"]], ["==", ["get", "id"], id ?? ""]];
}

function addSpotLayers(map: MapLibreMap, spots: PinnedSpot[]) {
  map.addSource("spots", {
    type: "geojson",
    cluster: true,
    clusterRadius: 40,
    clusterMaxZoom: CLUSTER_MAX_ZOOM,
    data: {
      type: "FeatureCollection",
      features: spots.map((spot) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [spot.lng, spot.lat] },
        properties: { id: spot.id },
      })),
    },
  });

  map.addLayer({
    id: "clusters",
    type: "circle",
    source: "spots",
    filter: ["has", "point_count"],
    paint: {
      "circle-color": INK,
      "circle-radius": ["step", ["get", "point_count"], 13, 5, 16, 15, 20],
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 2,
    },
  });

  map.addLayer({
    id: "cluster-count",
    type: "symbol",
    source: "spots",
    filter: ["has", "point_count"],
    layout: {
      "text-field": ["get", "point_count_abbreviated"],
      "text-font": ["Noto Sans Bold"],
      "text-size": 12,
      "text-allow-overlap": true,
    },
    paint: { "text-color": "#ffffff" },
  });

  map.addLayer({
    id: "spot-halo",
    type: "circle",
    source: "spots",
    filter: selectedFilter(null),
    paint: { "circle-color": INK, "circle-opacity": 0.12, "circle-radius": 18 },
  });

  map.addLayer({
    id: "spots",
    type: "circle",
    source: "spots",
    filter: ["!", ["has", "point_count"]],
    paint: {
      "circle-color": INK,
      "circle-radius": 6,
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 2,
    },
  });
}

function bindInteractions(map: MapLibreMap, select: (id: string | null) => void) {
  map.on("click", "spots", (event) => {
    const id = event.features?.[0]?.properties?.id;
    if (typeof id === "string") select(id);
  });

  map.on("click", "clusters", async (event) => {
    const feature = event.features?.[0];
    const source = map.getSource<GeoJSONSource>("spots");
    if (!feature || !source || feature.geometry.type !== "Point") return;
    const zoom = await source.getClusterExpansionZoom(feature.properties.cluster_id);
    map.easeTo({ center: feature.geometry.coordinates as [number, number], zoom });
  });

  // Clicking empty map closes the open card.
  map.on("click", (event) => {
    const hits = map.queryRenderedFeatures(event.point, { layers: ["spots", "clusters"] });
    if (hits.length === 0) select(null);
  });

  for (const layer of ["spots", "clusters"]) {
    map.on("mouseenter", layer, () => {
      map.getCanvas().style.cursor = "pointer";
    });
    map.on("mouseleave", layer, () => {
      map.getCanvas().style.cursor = "";
    });
  }
}

/** Built as DOM nodes with textContent, so nothing in the data is parsed as HTML. */
function popupContent(spot: PinnedSpot): HTMLElement {
  const root = document.createElement("div");
  root.className = "space-y-1 pr-4";

  const add = (tag: "p" | "a", text: string, className: string) => {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    root.appendChild(el);
    return el;
  };

  const nameClass = `block text-base leading-snug tracking-tight text-[#212121] ${GeistPixelLine.className}`;
  if (spot.url) {
    const link = add("a", spot.name, `${nameClass} hover:opacity-70 transition-opacity`);
    link.setAttribute("href", spot.url);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  } else {
    add("p", spot.name, nameClass);
  }

  const meta = [formatPlace(spot), formatVisit(spot)].filter(Boolean).join(" · ");
  add("p", meta, "text-xs font-light text-[#212121]/60");
  if (spot.order) add("p", spot.order, "pt-1 text-sm font-light text-[#212121]");
  if (spot.note) add("p", spot.note, "text-sm font-light leading-relaxed text-[#212121]/80");

  return root;
}
