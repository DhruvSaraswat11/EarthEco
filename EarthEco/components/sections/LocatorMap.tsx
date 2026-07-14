"use client";

import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";

export interface MapSite {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  hours: string;
  distanceKm?: number;
}

interface LocatorMapProps {
  sites: MapSite[];
  selectedSiteId: string | null;
  onSelectSite: (site: MapSite) => void;
  userPos: { lat: number; lng: number } | null;
}

function RouteLine({
  userPos,
  destination,
}: {
  userPos: { lat: number; lng: number } | null;
  destination: MapSite | null;
}) {
  const [route, setRoute] = useState<[number, number][]>([]);

  useEffect(() => {
    if (!userPos || !destination) {
      setRoute([]);
      return;
    }

    async function fetchRoute() {
      if (!userPos || !destination) return;
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${userPos.lng},${userPos.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`
        );

        const data = await res.json();

        if (data.routes?.length) {
          const coords = data.routes[0].geometry.coordinates.map(
            ([lng, lat]: [number, number]) => [lat, lng]
          );

          setRoute(coords);
        }
      } catch (err) {
        console.error("Route fetch failed:", err);
      }
    }

    fetchRoute();
  }, [userPos, destination]);

  if (!route.length) return null;

  return (
    <Polyline
      positions={route}
      pathOptions={{
        color: "#4C8A1E",
        weight: 6,
        opacity: 0.9,
        lineCap: "round",
        lineJoin: "round",
      }}
    />
  );
}

function siteIcon(isSelected: boolean) {
  const size = isSelected ? 38 : 32;
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width:${size}px;height:${size}px;border-radius:50%;
        background:${isSelected ? "#4C8A1E" : "#2E7D32"};
        border:3px solid ${isSelected ? "#FFFFFF" : "#E8F5E9"};
        display:flex;align-items:center;justify-content:center;
        box-shadow:${isSelected ? "0 0 0 6px rgba(76,138,30,0.28), 0 4px 10px rgba(0,0,0,0.35)" : "0 3px 8px rgba(0,0,0,0.3)"};
        pointer-events:auto;
        cursor:pointer;
      ">
        <svg width="${isSelected ? 17 : 15}" height="${isSelected ? 17 : 15}" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.5">
          <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
          <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
        </svg>
      </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

const youIcon = L.divIcon({
  className: "",
  html: `
    <div style="
      width:22px;height:22px;border-radius:50%;
      background:#E65100;
      border:3px solid #FFFFFF;
      box-shadow:0 0 0 5px rgba(230,81,0,0.25), 0 3px 8px rgba(0,0,0,0.35);
      pointer-events:auto;
    "></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function FlyToSelected({ site }: { site: MapSite | null }) {
  const map = useMap();
  useEffect(() => {
    if (site) map.flyTo([site.lat, site.lng], Math.max(map.getZoom(), 13), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site?.id]);
  return null;
}

export default function LocatorMap({ sites, selectedSiteId, onSelectSite, userPos }: LocatorMapProps) {
  const center: [number, number] = userPos
    ? [userPos.lat, userPos.lng]
    : sites[0]
    ? [sites[0].lat, sites[0].lng]
    : [27.1767, 78.0081];
  const selected = sites.find((s) => s.id === selectedSiteId) ?? null;

  return (
    <MapContainer center={center} zoom={13} style={{ width: "100%", height: "100%", background: "#EAEAE0" }}>
      {/* Light "Voyager" basemap — much better contrast for colored markers than the dark tile set */}
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        subdomains={["a", "b", "c", "d"]}
      />
      {userPos && (
        <Marker position={[userPos.lat, userPos.lng]} icon={youIcon}>
          <Popup>You are here</Popup>
        </Marker>
      )}
      
      {sites.map((site) => (
        <Marker
          key={site.id}
          position={[site.lat, site.lng]}
          icon={siteIcon(site.id === selectedSiteId)}
          eventHandlers={{
            click: () => {
              console.log("marker clicked:", site.name);
              onSelectSite(site);
            },
          }}
        >
          <Popup>
            <strong>{site.name}</strong>
            <br />
            {site.address}
            <br />
            {site.hours}
            {site.distanceKm != null && (
              <>
                <br />
                {site.distanceKm.toFixed(1)} km away
              </>
            )}
          </Popup>
        </Marker>
      ))}
      <RouteLine
  userPos={userPos}
  destination={selected}
/>
      <FlyToSelected site={selected} />
    </MapContainer>
  );
}
