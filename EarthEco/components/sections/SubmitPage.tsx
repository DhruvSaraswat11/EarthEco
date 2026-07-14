"use client";

import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/AppContext";
import Button from "@/components/ui/Button";

interface SubmitPageProps {
  onNavigate: (page: string) => void;
}

const CATEGORIES = [
  "Phone / Tablet",
  "Laptop / Desktop",
  "Battery",
  "Monitor / TV",
  "Small appliance",
];

interface Photo {
  id: string;
  file: File;
  url: string; // object URL for preview
}

export default function SubmitPage({ onNavigate }: SubmitPageProps) {
  const { loggedIn, showToast, refreshUser } = useApp();

  const [photos, setPhotos] = useState<Photo[]>([]);

  // Two separate inputs: one forces the camera on mobile, one opens the gallery
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [description, setDescription] = useState(
    "Screen has a hairline crack, battery drains fast but device powers on fine. Charger included."
  );

  const [brand, setBrand] = useState("Samsung");
  const [model, setModel] = useState("Galaxy M32");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState("14 MG Road, Agra, UP");

  const [submitting, setSubmitting] = useState(false);

  // Revoke object URLs when photos are removed or component unmounts, to avoid memory leaks
  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Gate: redirect to login if not logged in
  if (!loggedIn) {
    return (
      <div style={{ minHeight: "80vh", background: "#F7F9F4", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center", maxWidth: 380, padding: "0 24px" }}>
          <div style={{ width: 56, height: 56, borderRadius: 14, background: "rgba(124,179,66,0.1)", border: "1px solid rgba(124,179,66,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5C9A2E" strokeWidth="1.8">
              <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
            </svg>
          </div>
          <h3 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 22, fontWeight: 700, color: "#1A2417", marginBottom: 10 }}>Login required</h3>
          <p style={{ fontSize: 14, color: "#6B7566", lineHeight: 1.65, marginBottom: 24, fontFamily: "Inter, sans-serif" }}>
            You need to be logged in to submit e-waste. It helps us assign a nearby certified worker and track your impact.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <Button variant="primary" onClick={() => onNavigate("login")}>Log in to continue</Button>
            <button onClick={() => onNavigate("home")} style={{ padding: "10px 18px", border: "1px solid #D8DED0", borderRadius: 8, background: "#fff", color: "#6B7566", fontSize: 14, cursor: "pointer", fontFamily: "Inter, sans-serif" }}>Back to home</button>
          </div>
        </div>
      </div>
    );
  }

  const openCamera = () => cameraInputRef.current?.click();
  const openGallery = () => galleryInputRef.current?.click();

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newPhotos: Photo[] = Array.from(fileList).map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      url: URL.createObjectURL(file),
    }));

    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  const handleCameraChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files);
    e.target.value = ""; // allow re-selecting the same file
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(e.target.files);
    e.target.value = "";
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((p) => p.id !== id);
    });
    showToast("Photo removed");
  };

  const handleSubmit = async () => {
    if (submitting) return;

    setSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("type", "pickup");
      formData.append("brand", brand);
      formData.append("model", model);
      formData.append("category", category);
      formData.append("description", description);
      formData.append("location", location);

      photos.forEach((photo) => {
        formData.append("photos", photo.file, photo.file.name);
      });

      const res = await fetch("/api/submissions", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Could not submit right now.", "error");
        return;
      }

      // Clean up preview URLs after a successful submit
      photos.forEach((p) => URL.revokeObjectURL(p.url));
      setPhotos([]);

      await refreshUser();

      showToast("Submitted! A nearby worker will be assigned shortly.");

      onNavigate("dashboard");
    } catch (err) {
      console.error(err);
      showToast("Network error. Is the backend reachable?", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const field = (label: string, children: React.ReactNode) => (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: "block", fontSize: 10.5, fontWeight: 600, marginBottom: 7, color: "#6B7566", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "Inter, sans-serif" }}>{label}</label>
      {children}
    </div>
  );

  const inputStyle = {
    width: "100%",
    padding: "11px 14px",
    border: "1.5px solid #D8DED0",
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "Inter, sans-serif",
    background: "#FFFFFF",
    color: "#1A2417",
    boxSizing: "border-box" as const,
    outline: "none",
  };

  const impactPreview: Record<string, { kg: string; co2: string; xp: string }> = {
    "Phone / Tablet": { kg: "0.4", co2: "1.1", xp: "+20" },
    "Laptop / Desktop": { kg: "2.5", co2: "12.6", xp: "+60" },
    Battery: { kg: "0.1", co2: "0.5", xp: "+10" },
    "Monitor / TV": { kg: "5.4", co2: "19.2", xp: "+45" },
    "Small appliance": { kg: "3.2", co2: "10.4", xp: "+35" },
  };
  const preview = impactPreview[category] ?? { kg: "1.0", co2: "3.0", xp: "+15" };

  return (
    <div className="page-enter" style={{ background: "#F7F9F4", minHeight: "100vh", color: "#1A2417" }}>
      {/* Header */}
      <div className="page-banner" style={{ background: "#EEF3E7", borderBottom: "1px solid #D8DED0" }}>
        <div className="inner-content">
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10 }}>// list an item</div>
          <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(26px,6vw,36px)", fontWeight: 700, color: "#1A2417", lineHeight: 1.1, letterSpacing: "-0.02em" }}>Submit E-Waste</h2>
          <p style={{ color: "#5C6B54", marginTop: 12, fontSize: 15, fontFamily: "Inter, sans-serif", lineHeight: 1.7 }}>Tell us what you&apos;re recycling and we&apos;ll route it to the nearest certified worker.</p>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px clamp(16px,5vw,40px) 64px" }}>
        <div className="rc-grid-sidebar-r" style={{ gap: 20 }}>
          {/* Form */}
          <div style={{ background: "#FFFFFF", border: "1px solid #E1E7D9", borderRadius: 12, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <div style={{ padding: "18px 24px", borderBottom: "1px solid #EDF1E6", background: "#FBFCF9" }}>
              <span style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15, fontWeight: 600, color: "#1A2417" }}>Device details</span>
            </div>
            <div style={{ padding: "clamp(16px,4vw,28px)" }}>
              {/* Hidden file inputs */}
              {/* capture="environment" opens the rear camera directly on mobile browsers */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                style={{ display: "none" }}
                onChange={handleCameraChange}
              />
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: "none" }}
                onChange={handleGalleryChange}
              />

              {/* Photo upload */}
              <div
                style={{
                  border: "1.5px dashed #C7D4BB",
                  borderRadius: 10,
                  padding: 28,
                  textAlign: "center",
                  background: "#F5F9F0",
                  marginBottom: 24,
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(124,179,66,0.12)", border: "1px solid rgba(124,179,66,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5C9A2E" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 16l-4.5-4.5L12 16l-2.5-2.5L3 19"/></svg>
                </div>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, color: "#3D4A38" }}>Add photos</div>
                <div style={{ fontSize: 12, color: "#7A8672", marginBottom: 16 }}>Clear photos help workers assess pickup needs faster</div>

                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={openCamera}
                    style={{
                      display: "flex", alignItems: "center", gap: 7,
                      padding: "9px 16px", borderRadius: 8,
                      border: "1px solid rgba(92,154,46,0.4)",
                      background: "rgba(124,179,66,0.1)",
                      color: "#4C8A1E", fontSize: 13, fontWeight: 600,
                      cursor: "pointer", fontFamily: "Inter, sans-serif",
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                      <circle cx="12" cy="13" r="4"/>
                    </svg>
                    Take Photo
                  </button>
                  <button
                    type="button"
                    onClick={openGallery}
                    style={{
                      display: "flex", alignItems: "center", gap: 7,
                      padding: "9px 16px", borderRadius: 8,
                      border: "1px solid #D8DED0",
                      background: "#FFFFFF",
                      color: "#3D4A38", fontSize: 13, fontWeight: 600,
                      cursor: "pointer", fontFamily: "Inter, sans-serif",
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
                    </svg>
                    Upload from Gallery
                  </button>
                </div>

                {photos.length > 0 && (
                  <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap", justifyContent: "center" }}>
                    {photos.map((photo) => (
                      <div
                        key={photo.id}
                        style={{
                          width: 64, height: 64, borderRadius: 8,
                          overflow: "hidden", position: "relative",
                          border: "1px solid #D8DED0",
                          background: "#FFFFFF",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={photo.file.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        />
                        <button
                          onClick={(e) => { e.stopPropagation(); removePhoto(photo.id); }}
                          style={{
                            position: "absolute", top: -6, right: -6,
                            width: 18, height: 18, borderRadius: "50%",
                            background: "#ef4444", border: "2px solid #FFFFFF",
                            cursor: "pointer", display: "flex",
                            alignItems: "center", justifyContent: "center",
                          }}
                        >
                          <svg width="7" height="7" viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth="2">
                            <line x1="1" y1="1" x2="9" y2="9"/><line x1="9" y1="1" x2="1" y2="9"/>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {field("Description",
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ ...inputStyle, resize: "vertical", minHeight: 84 }}
                />
              )}
              <div className="rc-grid-2" style={{ gap: 14 }}>
                {field("Brand", <input type="text" value={brand} onChange={(e) => setBrand(e.target.value)} style={inputStyle} />)}
                {field("Model", <input type="text" value={model} onChange={(e) => setModel(e.target.value)} style={inputStyle} />)}
              </div>
              {field("Device category",
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              )}
              {field("Pickup location",
                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} style={inputStyle} />
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Summary */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E1E7D9", borderRadius: 12, padding: 22, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#7A8672", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 14 }}>Submission summary</div>
              {[
                { k: "Item",     v: [brand, model].filter(Boolean).join(" ") || "—" },
                { k: "Category", v: category },
                { k: "Location", v: location || "—" },
                { k: "Photos",   v: String(photos.length) },
              ].map((row) => (
                <div key={row.k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "9px 0", borderBottom: "1px solid #EDF1E6" }}>
                  <span style={{ color: "#7A8672" }}>{row.k}</span>
                  <span style={{ fontWeight: 600, color: "#1A2417", textAlign: "right", maxWidth: 180 }}>{row.v}</span>
                </div>
              ))}
              {/* Impact preview */}
              <div style={{ background: "#F5F9F0", borderRadius: 8, padding: "14px 12px", marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, border: "1px solid #E1E7D9" }}>
                {[{ val: preview.kg, label: "kg saved" }, { val: preview.co2, label: "kg CO₂" }, { val: preview.xp, label: "XP" }].map((item) => (
                  <div key={item.label} style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 18, color: "#4C8A1E" }}>{item.val}</div>
                    <div style={{ fontSize: 9.5, color: "#7A8672", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 3, fontFamily: "JetBrains Mono, monospace" }}>{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Checklist */}
            <div style={{ background: "#FFFFFF", border: "1px solid #E1E7D9", borderRadius: 12, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#7A8672", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12 }}>Pre-submission</div>
              {["Data backed up & factory reset", "SIM / SD card removed", "Charger included if available", "Correct address confirmed"].map((item) => (
                <div key={item} style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 9, fontSize: 12.5, color: "#3D4A38", fontFamily: "Inter, sans-serif" }}>
                  <svg width="14" height="14" viewBox="0 0 15 15" fill="none">
                    <circle cx="7.5" cy="7.5" r="7" stroke="rgba(92,154,46,0.5)" strokeWidth="1"/>
                    <path d="M4 7.5l2.5 2.5 4.5-5" stroke="#5C9A2E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {item}
                </div>
              ))}
            </div>

            <Button
              variant="primary"
              style={{ width: "100%", padding: "13px", opacity: submitting ? 0.7 : 1 }}
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Submit to Nearest Worker →"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
