"use client";

import { useState, useEffect } from "react";

interface DeviceCategory {
  icon: React.ReactNode;
  risk: string;
  riskColor: string;
  title: string;
  desc: string;
  steps: string[];
}

const categories: DeviceCategory[] = [
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 28, height: 28 }}><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/></svg>,
    risk: "Data risk", riskColor: "#C9622F",
    title: "Phones & Tablets",
    desc: "Contain lithium batteries and personal data. Handle with care, never crush.",
    steps: ["Back up and factory reset", "Remove SIM and SD cards", "Keep battery from puncture", "Drop off, don't bin it"],
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 28, height: 28 }}><rect x="6" y="7" width="6" height="14" rx="1"/><line x1="9" y1="4" x2="9" y2="7"/><rect x="13" y="10" width="6" height="11" rx="1"/><line x1="16" y1="7" x2="16" y2="10"/></svg>,
    risk: "Hazardous", riskColor: "#D64533",
    title: "Batteries",
    desc: "Lithium-ion and alkaline batteries can leak or ignite if damaged.",
    steps: ["Never throw in household trash", "Tape terminals to prevent shorts", "Store in a cool, dry bag", "Use a battery-specific bin"],
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 28, height: 28 }}><rect x="2" y="4" width="20" height="13" rx="1"/><line x1="2" y1="20" x2="22" y2="20"/><line x1="9" y1="20" x2="9" y2="17"/><line x1="15" y1="20" x2="15" y2="17"/></svg>,
    risk: "Data risk", riskColor: "#C9622F",
    title: "Laptops & Desktops",
    desc: "Hold sensitive files and a non-removable battery in most models.",
    steps: ["Wipe hard drive securely", "Sign out of all accounts", "Remove external drives", "Submit with charger if possible"],
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 28, height: 28 }}><rect x="3" y="3" width="18" height="12" rx="1"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="15" x2="12" y2="21"/></svg>,
    risk: "Low risk", riskColor: "#4C8A1E",
    title: "Monitors & TVs",
    desc: "Older CRT models contain leaded glass — handle differently from flat panels.",
    steps: ["Note if it's CRT or flat-panel", "Keep screen face-protected", "Detach stand if heavy", "Schedule a pickup for large units"],
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 28, height: 28 }}><path d="M4 4h16v12H4z"/><path d="M9 20h6M12 16v4"/><circle cx="8" cy="9" r="1.4"/><circle cx="12" cy="9" r="1.4"/><circle cx="16" cy="9" r="1.4"/></svg>,
    risk: "Low risk", riskColor: "#4C8A1E",
    title: "Small Appliances",
    desc: "Chargers, routers, cables, and other peripherals you've outgrown.",
    steps: ["Bundle cables together", "Check for a built-in battery", "Group small items in one bag", "Drop off anytime, no prep needed"],
  },
  {
    icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 28, height: 28 }}><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="8" cy="12" r="2"/><line x1="14" y1="10" x2="18" y2="10"/><line x1="14" y1="14" x2="16" y2="14"/></svg>,
    risk: "Data risk", riskColor: "#C9622F",
    title: "Printers & Scanners",
    desc: "Ink cartridges and stored print logs need separate handling.",
    steps: ["Remove and recycle ink/toner", "Clear stored fax/print history", "Detach paper trays", "Submit body separately from cartridges"],
  },
];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function RecyclePage() {
  const [expanded, setExpanded] = useState<string | null>(null);
  useReveal();

  return (
    <div className="page-enter" style={{ background: "#F7F9F4", minHeight: "100vh" }}>
      {/* Page banner */}
      <div className="page-banner" style={{ background: "#EEF3E7", borderBottom: "1px solid #D8DED0" }}>
        <div className="inner-content">
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10 }}>// device prep guides</div>
          <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(26px,6vw,36px)", fontWeight: 700, color: "#1A2417", lineHeight: 1.1 }}>How to recycle, by device</h2>
          <p style={{ color: "#5C6B54", marginTop: 12, fontSize: 15, maxWidth: 560, lineHeight: 1.7 }}>Every device needs different prep. Pick yours below for step-by-step instructions before you drop it off.</p>
        </div>
      </div>

      {/* Process timeline strip */}
      <div style={{ background: "#FFFFFF", borderBottom: "1px solid #E1E7D9", padding: "22px clamp(16px,5vw,40px)", overflowX: "auto" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", minWidth: 720 }}>
          {["Prep your device", "Drop it off", "It gets sorted", "Metals recovered", "You get your impact stats"].map((step, i, arr) => (
            <div key={step} style={{ display: "flex", alignItems: "center", flex: i < arr.length - 1 ? 1 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(124,179,66,0.15)", border: "1px solid rgba(92,154,46,0.4)", color: "#4C8A1E", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "JetBrains Mono, monospace", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                <span style={{ fontSize: 12.5, color: "#5C6B54", fontWeight: 500, whiteSpace: "nowrap", fontFamily: "Inter, sans-serif" }}>{step}</span>
              </div>
              {i < arr.length - 1 && <div style={{ flex: 1, height: 1, background: "linear-gradient(90deg, rgba(92,154,46,0.35), rgba(92,154,46,0.1))", margin: "0 14px" }} />}
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px clamp(16px,5vw,40px) 72px" }}>
        <div className="reveal" style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 13.5, color: "#7A8672", fontFamily: "JetBrains Mono, monospace" }}>// click a device card to expand prep steps</p>
        </div>
        <div className="rc-grid-3" style={{ gap: 16 }}>
          {categories.map((cat, idx) => {
            const isOpen = expanded === cat.title;
            const delayClass = `delay-${(idx % 3) + 1}`;
            return (
              <div
                key={cat.title}
                className={`reveal ${delayClass} lift`}
                style={{
                  background: "#FFFFFF",
                  border: `1.5px solid ${isOpen ? "rgba(92,154,46,0.5)" : "#E1E7D9"}`,
                  borderRadius: 12,
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                  boxShadow: isOpen ? "0 8px 32px rgba(76,138,30,0.12)" : "0 1px 3px rgba(0,0,0,0.04)",
                }}
                onClick={() => setExpanded(isOpen ? null : cat.title)}
              >
                {/* Card header */}
                <div style={{ background: isOpen ? "#F0F5EA" : "#FBFCF9", padding: "22px 22px 18px", display: "flex", alignItems: "flex-start", justifyContent: "space-between", borderBottom: "1px solid #EDF1E6", transition: "background 0.2s" }}>
                  <span style={{ color: "#4C8A1E" }}>{cat.icon}</span>
                  <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9.5, textTransform: "uppercase", color: cat.riskColor, border: `1px solid ${cat.riskColor}44`, background: `${cat.riskColor}14`, padding: "3px 8px", borderRadius: 4, letterSpacing: "0.04em" }}>{cat.risk}</span>
                </div>
                <div style={{ padding: "18px 20px 20px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <h4 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 16.5, fontWeight: 600, color: "#1A2417" }}>{cat.title}</h4>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.25s cubic-bezier(0.16,1,0.3,1)", flexShrink: 0 }}>
                      <path d="M4 6l4 4 4-4" stroke="#4C8A1E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <p style={{ fontSize: 13.5, color: "#5C6B54", lineHeight: 1.6, marginBottom: isOpen ? 16 : 0 }}>{cat.desc}</p>
                  {isOpen && (
                    <div style={{ borderTop: "1px solid #E1E7D9", paddingTop: 16, display: "flex", flexDirection: "column", gap: 10, animation: "fadeSlideUp 0.3s ease both" }}>
                      {cat.steps.map((step, i) => (
                        <div key={step} style={{ display: "flex", gap: 10, fontSize: 13.5, alignItems: "flex-start" }}>
                          <span style={{ fontFamily: "JetBrains Mono, monospace", color: "#4C8A1E", fontWeight: 700, fontSize: 11, flexShrink: 0, marginTop: 2, background: "rgba(124,179,66,0.12)", border: "1px solid rgba(92,154,46,0.3)", borderRadius: 4, padding: "2px 6px" }}>{String(i + 1).padStart(2, "0")}</span>
                          <span style={{ color: "#3D4A38", lineHeight: 1.5 }}>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Info note */}
        <div className="reveal" style={{ marginTop: 40, background: "rgba(124,179,66,0.06)", border: "1px solid rgba(92,154,46,0.2)", borderRadius: 10, padding: "20px 24px", display: "flex", gap: 16, alignItems: "flex-start" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <p style={{ fontSize: 13.5, color: "#3D4A38", lineHeight: 1.65, fontFamily: "Inter, sans-serif" }}>
            Not sure which category your device falls into? Our drop-off partners accept all consumer electronics — just bring it in and let the technicians sort it for you. No prep is always better than binning it.
          </p>
        </div>
      </div>
    </div>
  );
}
