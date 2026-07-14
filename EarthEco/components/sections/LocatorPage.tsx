"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { useApp } from "@/lib/AppContext";
import Button from "@/components/ui/Button";
import { haversineKm } from "@/lib/geo";
import type { MapSite } from "./LocatorMap";

const LocatorMap = dynamic(() => import("./LocatorMap"), {
  ssr: false,
  loading: () => (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#7A8672", fontFamily: "Inter, sans-serif", fontSize: 13 }}>
      Loading map…
    </div>
  ),
});

const CHIPS = ["Phone", "Laptop", "Batteries", "Monitor", "Printer", "Cables", "Others"];
const CHIP_TO_CATEGORY: Record<string, string> = {
  Phone: "Phone / Tablet",
  Laptop: "Laptop / Desktop",
  Batteries: "Battery",
  Monitor: "Monitor / TV",
  Printer: "Small appliance",
  Cables: "Small appliance",
  Others: "Small appliance",
};

// Agra, UP — last-resort center if geolocation AND address geocoding both fail.
const FALLBACK_POS = { lat: 27.1767, lng: 78.0081 };

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

// Free OSM geocoder — no API key needed. Swap for Google Geocoding if you
// already have a Maps key wired up elsewhere in the project.
async function geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null> {
  const trimmed = address.trim();
  if (!trimmed) return null;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(trimmed)}`,
      { headers: { Accept: "application/json" } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;
    const { lat, lon } = data[0];
    const parsed = { lat: parseFloat(lat), lng: parseFloat(lon) };
    if (Number.isNaN(parsed.lat) || Number.isNaN(parsed.lng)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function LocatorPage() {
  const { showToast, loggedIn } = useApp();
  const [sites, setSites] = useState<MapSite[]>([]);
  const [sitesLoading, setSitesLoading] = useState(true);
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  // True once we have a real GPS fix. While false, we treat pickupAddress as
  // the source of truth for centering the map.
  const [geoLocated, setGeoLocated] = useState(false);
  const [geocodingAddress, setGeocodingAddress] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [selectedChips, setSelectedChips] = useState<string[]>(["Phone", "Batteries"]);
  const [pickupAddress, setPickupAddress] = useState("14 MG Road, Agra, UP");
  const [preferredDate, setPreferredDate] = useState(tomorrow());
  const [confirming, setConfirming] = useState(false);

  const geocodeDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load real sites from MongoDB.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/sites");
        const data = await res.json();
        const loaded: MapSite[] = (data.sites || []).map((s: { _id: string; name: string; address: string; lat: number; lng: number; hours: string }) => ({
          id: s._id,
          name: s.name,
          address: s.address,
          lat: s.lat,
          lng: s.lng,
          hours: s.hours,
        }));
        setSites(loaded);
        if (loaded.length === 0) {
          showToast("No sites found yet — visit /api/seed once to load demo sites.", "error");
        }
      } catch {
        showToast("Could not load recycling sites.", "error");
      } finally {
        setSitesLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fall back to geocoding the pickup address when we can't use GPS.
  const useAddressFallback = useCallback(async (reasonToast?: string) => {
    if (reasonToast) showToast(reasonToast, "error");
    setGeocodingAddress(true);
    const geocoded = await geocodeAddress(pickupAddress);
    setGeocodingAddress(false);
    if (geocoded) {
      setUserPos(geocoded);
    } else {
      setUserPos(FALLBACK_POS);
      showToast("Could not locate that address either — showing default location.", "error");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickupAddress, showToast]);

  // Live-track the user's location; fall back to the pickup address if denied/unavailable.
  // Uses watchPosition (not a one-time getCurrentPosition call) so userPos
  // keeps updating as the user's real position changes, and the "You" marker
  // moves with it. Whether the map viewport auto-follows or stays put while
  // the user pans is a LocatorMap concern, not decided here.
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      useAddressFallback("Geolocation not supported by this browser — using your pickup address instead.");
      return;
    }

    if (typeof window !== "undefined" && !window.isSecureContext) {
      useAddressFallback("Location requires HTTPS — using your pickup address instead.");
      return;
    }

    let gotFirstFix = false;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGeoLocated(true);
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        gotFirstFix = true;
        if (pos.coords.accuracy > 5000) {
          showToast(`Location accuracy is low (~${Math.round(pos.coords.accuracy / 1000)}km) — you can adjust the pickup address instead.`, "error");
        }
      },
      (err) => {
        if (gotFirstFix) return; // already tracking fine, ignore a transient error
        const msg =
          err.code === err.PERMISSION_DENIED
            ? "Location permission denied — using your pickup address instead."
            : err.code === err.TIMEOUT
            ? "Location request timed out — using your pickup address instead."
            : "Could not determine your location — using your pickup address instead.";
        useAddressFallback(msg);
      },
      { timeout: 8000, enableHighAccuracy: true, maximumAge: 0 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If we never got a GPS fix, re-geocode whenever the user edits the pickup
  // address (debounced so we don't hammer the geocoder on every keystroke).
  useEffect(() => {
    if (geoLocated) return; // real GPS fix takes priority — don't override it
    if (geocodeDebounceRef.current) clearTimeout(geocodeDebounceRef.current);
    geocodeDebounceRef.current = setTimeout(() => {
      useAddressFallback();
    }, 800);
    return () => {
      if (geocodeDebounceRef.current) clearTimeout(geocodeDebounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickupAddress, geoLocated]);

  const sitesWithDistance = useMemo(() => {
    const origin = userPos ?? FALLBACK_POS;
    return sites
      .map((s) => ({ ...s, distanceKm: haversineKm(origin, s) }))
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [sites, userPos]);

  // Default to the nearest site once distances are known.
  useEffect(() => {
    if (!selectedSiteId && sitesWithDistance.length > 0) {
      setSelectedSiteId(sitesWithDistance[0].id);
    }
  }, [sitesWithDistance, selectedSiteId]);

  const selectedSite = sitesWithDistance.find((s) => s.id === selectedSiteId) ?? null;

  const toggleChip = (chip: string) => {
    setSelectedChips((prev) => prev.includes(chip) ? prev.filter((c) => c !== chip) : [...prev, chip]);
  };

  const handleConfirm = async () => {
    if (!selectedSite) return;
    if (!loggedIn) { showToast("Log in to schedule a drop-off.", "error"); return; }
    if (confirming) return;
    setConfirming(true);
    try {
      const primaryChip = selectedChips[0] ?? "Others";
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "dropoff",
          category: CHIP_TO_CATEGORY[primaryChip] ?? "Small appliance",
          description: selectedChips.length > 0 ? `Items: ${selectedChips.join(", ")}` : undefined,
          location: pickupAddress,
          siteId: selectedSite.id,
          siteName: selectedSite.name,
          scheduledDate: preferredDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not schedule drop-off.", "error");
        return;
      }
      showToast(`Drop-off scheduled at ${selectedSite.name}`);
    } catch {
      showToast("Network error. Is the backend reachable?", "error");
    } finally {
      setConfirming(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    border: "1.5px solid #D8DED0",
    borderRadius: 7,
    fontSize: 14,
    fontFamily: "Inter, sans-serif",
    background: "#FFFFFF",
    color: "#1A2417",
    boxSizing: "border-box" as const,
    outline: "none",
    transition: "border-color 0.15s",
  };

  return (
    <div className="page-enter" style={{ background: "#F7F9F4", minHeight: "100vh" }}>
      {/* Page banner */}
      <div className="page-banner" style={{ background: "#EEF3E7", borderBottom: "1px solid #D8DED0" }}>
        <div className="inner-content">
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10 }}>// find a location</div>
          <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(26px,6vw,36px)", fontWeight: 700, color: "#1A2417", lineHeight: 1.1 }}>Drop-off Locator</h2>
          <p style={{ color: "#5C6B54", marginTop: 12, fontSize: 15, lineHeight: 1.7 }}>Tell us what you're recycling and we'll match you with the nearest certified site.</p>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px clamp(16px,5vw,40px) 72px" }}>
        <div className="rc-grid-sidebar-l" style={{ gap: 20 }}>
          {/* Left panel */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Step 1 */}
            <div className="rc-card" style={{ borderRadius: 12, overflow: "hidden", background: "#FFFFFF", border: "1px solid #E1E7D9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div style={{ background: "#FBFCF9", padding: "14px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #EDF1E6" }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(124,179,66,0.15)", border: "1px solid rgba(92,154,46,0.4)", color: "#4C8A1E", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "JetBrains Mono, monospace", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>1</div>
                <h4 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15, fontWeight: 600, color: "#1A2417" }}>Pickup details</h4>
              </div>
              <div style={{ padding: 18 }}>
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 10.5, fontWeight: 600, marginBottom: 7, color: "#6B7566", textTransform: "uppercase", letterSpacing: "0.08em" }}>Pickup address</label>
                  <input type="text" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} style={inputStyle}
                    onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(92,154,46,0.5)"; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = "#D8DED0"; }}
                  />
                  {!geoLocated && (
                    <div style={{ fontSize: 11, color: geocodingAddress ? "#7A8672" : "#8AA37A", marginTop: 6 }}>
                      {geocodingAddress ? "Locating this address…" : "Map is centered on this address (GPS unavailable)."}
                    </div>
                  )}
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 10.5, fontWeight: 600, marginBottom: 7, color: "#6B7566", textTransform: "uppercase", letterSpacing: "0.08em" }}>Preferred date</label>
                  <input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} style={inputStyle}
                    onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(92,154,46,0.5)"; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = "#D8DED0"; }}
                  />
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="rc-card" style={{ borderRadius: 12, overflow: "hidden", background: "#FFFFFF", border: "1px solid #E1E7D9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div style={{ background: "#FBFCF9", padding: "14px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #EDF1E6" }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(124,179,66,0.1)", border: "1px solid #D8DED0", color: "#6B7566", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "JetBrains Mono, monospace", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>2</div>
                <h4 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15, fontWeight: 600, color: "#1A2417" }}>What are you recycling?</h4>
              </div>
              <div style={{ padding: 18, display: "flex", gap: 8, flexWrap: "wrap" }}>
                {CHIPS.map((chip) => (
                  <button key={chip} onClick={() => toggleChip(chip)} style={{
                    fontSize: 12.5, padding: "7px 14px", borderRadius: 20,
                    border: `1.5px solid ${selectedChips.includes(chip) ? "#5C9A2E" : "#D8DED0"}`,
                    background: selectedChips.includes(chip) ? "rgba(124,179,66,0.14)" : "#FFFFFF",
                    color: selectedChips.includes(chip) ? "#3D6B15" : "#6B7566",
                    cursor: "pointer", fontWeight: selectedChips.includes(chip) ? 600 : 400,
                    fontFamily: "Inter, sans-serif", transition: "all 0.15s",
                  }}>
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3 */}
            <div className="rc-card" style={{ borderRadius: 12, overflow: "hidden", background: "#FFFFFF", border: "1px solid #E1E7D9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div style={{ background: "#FBFCF9", padding: "14px 20px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #EDF1E6" }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(124,179,66,0.1)", border: "1px solid #D8DED0", color: "#6B7566", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "JetBrains Mono, monospace", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>3</div>
                <h4 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15, fontWeight: 600, color: "#1A2417" }}>Confirm drop-off</h4>
              </div>
              <div style={{ padding: 18 }}>
                {[
                  { k: "Nearest site", v: selectedSite?.name ?? "—" },
                  { k: "Distance",    v: selectedSite ? `${selectedSite.distanceKm.toFixed(1)} km` : "—" },
                  { k: "Open until",  v: selectedSite?.hours ?? "—" },
                  { k: "Items",       v: selectedChips.length > 0 ? selectedChips.join(", ") : "—" },
                ].map((row) => (
                  <div key={row.k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "9px 0", borderBottom: "1px solid #EDF1E6" }}>
                    <span style={{ color: "#7A8672" }}>{row.k}</span>
                    <span style={{ fontWeight: 600, color: "#1A2417", textAlign: "right", maxWidth: 190, fontSize: 12.5 }}>{row.v}</span>
                  </div>
                ))}
                <Button
                  variant="primary"
                  style={{ width: "100%", marginTop: 18, opacity: confirming || !selectedSite ? 0.7 : 1 }}
                  onClick={handleConfirm}
                  disabled={confirming || !selectedSite}
                >
                  {confirming ? "Scheduling…" : "Confirm Drop-off →"}
                </Button>
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="rc-card" style={{ borderRadius: 12, overflow: "hidden", minHeight: 380, display: "flex", flexDirection: "column", background: "#FFFFFF", border: "1px solid #E1E7D9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <div style={{ background: "#FBFCF9", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #EDF1E6" }}>
              <span style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15, fontWeight: 600, color: "#1A2417" }}>Nearby certified sites</span>
              <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#4C8A1E", letterSpacing: "0.08em", background: "rgba(124,179,66,0.12)", padding: "3px 9px", borderRadius: 4 }}>
                {sitesLoading ? "Loading…" : `${sites.length} sites found`}
              </span>
            </div>
            <div style={{ flex: 1, position: "relative", minHeight: 320 }}>
              <LocatorMap
                sites={sitesWithDistance}
                selectedSiteId={selectedSiteId}
                onSelectSite={(site) => setSelectedSiteId(site.id)}
                userPos={userPos}
              />
              {/* Legend */}
              <div style={{ position: "absolute", bottom: 14, left: 14, background: "rgba(255,255,255,0.95)", border: "1px solid #D8DED0", borderRadius: 7, padding: "10px 14px", fontSize: 11.5, display: "flex", gap: 14, zIndex: 500, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
                {[{ color: "#E65100", label: "You" }, { color: "#4C8A1E", label: "Selected" }, { color: "#2E7D32", label: "Other sites" }].map((item) => (
                  <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 6, color: "#3D4A38" }}>
                    <div style={{ width: 9, height: 9, borderRadius: "50%", background: item.color }} />{item.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
