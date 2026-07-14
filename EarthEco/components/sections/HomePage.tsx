"use client";

import { useEffect, useRef } from "react";
import Button from "@/components/ui/Button";
import { useApp } from "@/lib/AppContext";

interface HomePageProps {
  onNavigate: (page: string) => void;
}

const PLATFORM_STATS = [
  { num: "38,200", unit: "kg",  label: "E-waste recovered",   sublabel: "Platform total" },
  { num: "97,400", unit: "kg",  label: "CO₂ prevented",       sublabel: "Equivalent impact" },
  { num: "4,820",  unit: "",    label: "Trees saved",          sublabel: "Carbon offset" },
  { num: "58,000", unit: "+",   label: "Devices submitted",    sublabel: "All time" },
];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); } }),
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const { loggedIn } = useApp();
  const handleCTA = () => onNavigate(loggedIn ? "submit" : "login");
  useReveal();

  return (
    <div className="page-enter">
      {/* ── Hero ── */}
      {/* Kept dark-overlay here on purpose — text sits directly on a photo, so the overlay stays dark for legibility regardless of the site's light theme. */}
      <section style={{ position: "relative", overflow: "hidden", minHeight: 700, display: "flex", alignItems: "center", color: "#F2EFE6" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "url('/hero-bg.jpeg')", backgroundSize: "cover", backgroundPosition: "center 30%", filter: "brightness(1.05) saturate(1.35) contrast(1.05)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(6,10,5,0.38) 0%, rgba(6,10,5,0.14) 32%, rgba(6,10,5,0.2) 65%, rgba(6,10,5,0.58) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 720px 560px at 50% 42%, rgba(5,8,4,0.5) 0%, rgba(5,8,4,0.2) 55%, transparent 80%)" }} />
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(124,179,66,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(124,179,66,0.03) 1px, transparent 1px)", backgroundSize: "48px 48px", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "10%", right: "15%", width: 560, height: 560, background: "radial-gradient(ellipse, rgba(124,179,66,0.08) 0%, transparent 65%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", left: "5%", width: 300, height: 300, background: "radial-gradient(ellipse, rgba(124,179,66,0.04) 0%, transparent 65%)", pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 2, maxWidth: 1100, margin: "0 auto", padding: "100px clamp(16px,5vw,40px) 90px", width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(6,10,5,0.55)", border: "1px solid rgba(124,179,66,0.35)", borderRadius: 100, padding: "5px 14px 5px 10px", marginBottom: 32, backdropFilter: "blur(6px)", animation: "fadeIn 0.6s ease both" }}>
            <span className="glow-dot" style={{ width: 7, height: 7, borderRadius: "50%", background: "#7CB342", flexShrink: 0 }} />
            <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#9ED15C", letterSpacing: "0.14em", textTransform: "uppercase" }}>Closing the loop on electronics</span>
          </div>

          <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(44px,6vw,68px)", fontWeight: 700, lineHeight: 1.03, letterSpacing: "-0.03em", maxWidth: 680, margin: "0 auto 24px", textShadow: "0 2px 6px rgba(0,0,0,0.75), 0 8px 36px rgba(0,0,0,0.6)", animation: "fadeSlideUp 0.7s 0.1s cubic-bezier(0.16,1,0.3,1) both" }}>
            Your old device<br />
            still has{" "}
            <span style={{ color: "#7CB342", position: "relative", display: "inline-block" }}>
              value
              <svg viewBox="0 0 90 8" style={{ position: "absolute", bottom: -4, left: 0, width: "100%", height: 8, overflow: "visible" }}>
                <path d="M2 6 Q45 1 88 6" stroke="#7CB342" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
              </svg>
            </span>
            {" "}inside it.
          </h1>

          <p style={{ fontSize: 17, lineHeight: 1.75, color: "#DCE3D2", maxWidth: 500, margin: "0 auto 40px", textShadow: "0 1px 4px rgba(0,0,0,0.85), 0 4px 18px rgba(0,0,0,0.6)", animation: "fadeSlideUp 0.7s 0.2s cubic-bezier(0.16,1,0.3,1) both" }}>
            Every phone, laptop, and battery holds metals worth recovering. EarthEco connects you to certified recyclers nearby — nothing toxic, nothing wasted.
          </p>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 64, justifyContent: "center", animation: "fadeSlideUp 0.7s 0.3s cubic-bezier(0.16,1,0.3,1) both" }}>
            <button
              onClick={() => onNavigate("locator")}
              style={{
                padding: "14px 28px",
                border: "1.5px solid #7CB342",
                borderRadius: 8,
                background: "rgba(124,179,66,0.32)",
                color: "#F4FBEA",
                fontSize: 15,
                fontFamily: "Inter, sans-serif",
                fontWeight: 600,
                cursor: "pointer",
                backdropFilter: "blur(8px)",
                boxShadow: "0 2px 22px rgba(124,179,66,0.3), 0 2px 18px rgba(0,0,0,0.35)",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(124,179,66,0.45)"; e.currentTarget.style.borderColor = "#9ED15C"; e.currentTarget.style.boxShadow = "0 2px 28px rgba(124,179,66,0.45), 0 2px 18px rgba(0,0,0,0.35)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(124,179,66,0.32)"; e.currentTarget.style.borderColor = "#7CB342"; e.currentTarget.style.boxShadow = "0 2px 22px rgba(124,179,66,0.3), 0 2px 18px rgba(0,0,0,0.35)"; }}
            >
              Find Drop-off Point
            </button>
            <button
              onClick={handleCTA}
              style={{
                padding: "13px 26px",
                border: "1.5px solid rgba(124,179,66,0.55)",
                borderRadius: 8,
                background: "rgba(124,179,66,0.16)",
                color: "#EAF5DC",
                fontSize: 15,
                fontFamily: "Inter, sans-serif",
                fontWeight: 600,
                cursor: "pointer",
                backdropFilter: "blur(8px)",
                boxShadow: "0 2px 18px rgba(0,0,0,0.35)",
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(124,179,66,0.28)"; e.currentTarget.style.borderColor = "#9ED15C"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(124,179,66,0.16)"; e.currentTarget.style.borderColor = "rgba(124,179,66,0.55)"; }}
            >
              Submit E-Waste →
            </button>
          </div>

          <div style={{
            display: "flex", alignItems: "center", gap: 32, flexWrap: "wrap", justifyContent: "center",
            background: "rgba(6,10,5,0.45)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 14, padding: "18px 32px",
            animation: "fadeSlideUp 0.7s 0.4s cubic-bezier(0.16,1,0.3,1) both",
          }}>
            {[
              { num: "410+", label: "Certified drop-off sites" },
              { num: "9,600", label: "Active recyclers" },
              { num: "99.2%", label: "Zero landfill rate" },
            ].map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: i > 0 ? 32 : 0 }}>
                {i > 0 && <div style={{ width: 1, height: 28, background: "rgba(255,255,255,0.14)", marginRight: 32 }} />}
                <div>
                  <div style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 23, fontWeight: 700, color: "#F2EFE6", lineHeight: 1, textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>{s.num}</div>
                  <div style={{ fontSize: 12, color: "#C8CFC0", marginTop: 6, textShadow: "0 1px 8px rgba(0,0,0,0.6)" }}>{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 80, background: "linear-gradient(transparent, #F7F9F4)", pointerEvents: "none" }} />
      </section>

      {/* ── What is E-Waste? ── */}
      <section style={{ background: "#F7F9F4" }}>
        <div className="reveal" style={{ maxWidth: 760, margin: "0 auto", padding: "84px clamp(16px,5vw,40px) 56px", textAlign: "center" }}>
          <div className="section-line" style={{ margin: "0 auto 12px" }} />
          <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 14 }}>Understanding the problem</div>
          <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(26px,5vw,34px)", fontWeight: 700, color: "#1A2417", letterSpacing: "-0.02em", marginBottom: 22 }}>What exactly is e-waste?</h2>
          <p style={{ fontSize: 15.5, lineHeight: 1.85, color: "#5C6B54", margin: "0 0 16px" }}>
            E-waste is any electronic device that's reached the end of its life — phones, laptops, TVs, chargers, batteries, even kitchen appliances. Inside that old hardware sits a mix of genuinely valuable metals like gold, copper, and palladium, sitting right alongside hazardous materials like lead, mercury, and cadmium.
          </p>
          <p style={{ fontSize: 15.5, lineHeight: 1.85, color: "#5C6B54", margin: 0 }}>
            Tossed in a regular bin, those toxins slowly leach into soil and water. Routed through a certified recycler like EarthEco instead, the same device is safely dismantled, its data permanently wiped, and its materials recovered for reuse — not buried.
          </p>
        </div>

        <div className="rc-grid-3" style={{ maxWidth: 1100, margin: "0 auto", padding: "0 clamp(16px,5vw,40px) 80px", gap: 16 }}>
          {[
            {
              icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8"><path d="M12 2L3 7v6c0 5 4 8 9 9 5-1 9-4 9-9V7l-9-5z" /><path d="M12 8v5" /><path d="M12 16.5v.01" /></svg>,
              title: "Hazardous if dumped",
              body: "Lead, mercury, and cadmium inside old electronics can contaminate soil and groundwater for decades after landfill.",
            },
            {
              icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.2 2.2L16 9" /></svg>,
              title: "Valuable if recovered",
              body: "A tonne of discarded smartphones holds more recoverable gold than a tonne of freshly mined ore.",
            },
            {
              icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8"><path d="M3 17l5-5 4 4 9-9" /><path d="M14 7h7v7" /></svg>,
              title: "Growing fast",
              body: "E-waste is the world's fastest-growing waste stream, already outpacing the planet's safe disposal capacity.",
            },
          ].map((item, i) => (
            <div key={i} className={`reveal delay-${i + 1} rc-card lift`} style={{ padding: "26px 24px", borderRadius: 12, background: "#FFFFFF", border: "1px solid #E1E7D9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
              <div style={{ width: 40, height: 40, borderRadius: 9, background: "rgba(124,179,66,0.1)", border: "1px solid rgba(92,154,46,0.25)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>{item.icon}</div>
              <h4 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15.5, fontWeight: 600, color: "#1A2417", marginBottom: 8 }}>{item.title}</h4>
              <p style={{ fontSize: 13.5, color: "#6B7566", lineHeight: 1.65 }}>{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Ticker / marquee strip ── */}
      <div style={{ background: "#EEF3E7", borderTop: "1px solid #D8DED0", borderBottom: "1px solid #D8DED0", overflow: "hidden", padding: "12px 0" }}>
        <div style={{ display: "flex", gap: 48, alignItems: "center", whiteSpace: "nowrap", animation: "shimmer 20s linear infinite" }}>
          {["♻️ 38,200 kg recovered", "🌱 4,820 trees saved", "⚡ 97,400 kg CO₂ prevented", "📦 58,000+ devices recycled", "🔒 Certified zero-landfill partners", "🗺 410+ drop-off sites in India",
            "♻️ 38,200 kg recovered", "🌱 4,820 trees saved", "⚡ 97,400 kg CO₂ prevented", "📦 58,000+ devices recycled"].map((t, i) => (
            <span key={i} style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#8FA37E", letterSpacing: "0.08em" }}>{t}</span>
          ))}
        </div>
      </div>

      {/* ── Platform Impact Totals ── */}
      <section style={{ background: "#F7F9F4" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "64px clamp(16px,5vw,40px)" }}>
          <div className="reveal" style={{ marginBottom: 40, textAlign: "center" }}>
            <div className="section-line" style={{ margin: "0 auto 12px" }} />
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10 }}>Platform impact</div>
            <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(24px,5vw,32px)", fontWeight: 700, color: "#1A2417", letterSpacing: "-0.02em" }}>Real results, measured in kilograms.</h2>
          </div>
          <div className="rc-grid-4" style={{ gap: 2, borderLeft: "1px solid #D8DED0" }}>
            {PLATFORM_STATS.map((s, i) => (
              <div
                key={i}
                className={`reveal delay-${i + 1} lift`}
                style={{
                  padding: "clamp(24px,5vw,40px) clamp(16px,4vw,28px)",
                  borderRight: "1px solid #D8DED0",
                  borderTop: "1px solid #D8DED0",
                  borderBottom: "1px solid #D8DED0",
                  position: "relative",
                  overflow: "hidden",
                  background: "#FFFFFF",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#F5F9F0"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "#FFFFFF"; }}
              >
                <div style={{ position: "absolute", top: 0, left: 0, width: 2, height: "100%", background: "linear-gradient(180deg, #5C9A2E 0%, transparent 100%)", opacity: 0.6 }} />
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#7A8672", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12 }}>{s.sublabel}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 6 }}>
                  <span style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(28px,6vw,40px)", fontWeight: 700, color: "#1A2417", letterSpacing: "-0.02em", lineHeight: 1 }}>{s.num}</span>
                  {s.unit && <span style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 20, fontWeight: 600, color: "#4C8A1E" }}>{s.unit}</span>}
                </div>
                <div style={{ fontSize: 13, color: "#5C6B54", fontFamily: "Inter, sans-serif" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ background: "#EEF3E7", borderTop: "1px solid #D8DED0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "80px clamp(16px,5vw,40px)" }}>
          <div className="reveal" style={{ marginBottom: 52 }}>
            <div className="section-line" />
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 12 }}>Why EarthEco</div>
            <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(26px,5vw,36px)", fontWeight: 700, color: "#1A2417", letterSpacing: "-0.02em", lineHeight: 1.1, maxWidth: 400 }}>
              Built for responsible recycling.
            </h2>
          </div>
          <div className="rc-grid-4" style={{ gap: 14 }}>
            {[
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8"><path d="M12 2L3 7v6c0 5 4 8 9 9 5-1 9-4 9-9V7l-9-5z"/><path d="M9 12l2 2 4-4"/></svg>,
                title: "Eco-friendly disposal",
                body: "Every partner site runs a verified zero-landfill process — nothing toxic ever reaches the ground.",
                tag: "Sustainability",
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/><path d="M12 15v2"/></svg>,
                title: "Secure data wiping",
                body: "Certified wiping software clears every device before any hardware recovery begins. Your data never travels with it.",
                tag: "Privacy",
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8"><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>,
                title: "Track your impact",
                body: "A live dashboard shows the kilograms, CO₂, and trees your recycling has actually saved.",
                tag: "Transparency",
              },
              {
                icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="1.8"><rect x="3" y="6" width="13" height="11" rx="1"/><path d="M16 10h3l2 3v4h-5"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="17.5" cy="18" r="1.5"/></svg>,
                title: "Schedule a pickup",
                body: "Can't get to a drop-off site? Book a pickup from your dashboard and we'll come to you.",
                tag: "Convenience",
              },
            ].map((item, i) => (
              <div
                key={i}
                className={`reveal delay-${i + 1} rc-card lift`}
                style={{ padding: "28px 22px", borderRadius: 12, cursor: "default", background: "#FFFFFF", border: "1px solid #E1E7D9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
              >
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#7A8672", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 18 }}>{item.tag}</div>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: "rgba(124,179,66,0.1)", border: "1px solid rgba(92,154,46,0.25)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>{item.icon}</div>
                <h4 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 16, fontWeight: 600, color: "#1A2417", marginBottom: 8 }}>{item.title}</h4>
                <p style={{ fontSize: 13.5, color: "#6B7566", lineHeight: 1.6 }}>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Process Steps ── */}
      <section style={{ background: "#F7F9F4", borderTop: "1px solid #D8DED0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "80px clamp(16px,5vw,40px)" }}>
          <div className="reveal" style={{ marginBottom: 52, textAlign: "center" }}>
            <div className="section-line" style={{ margin: "0 auto 12px" }} />
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 12 }}>How it works</div>
            <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(26px,5vw,36px)", fontWeight: 700, color: "#1A2417", letterSpacing: "-0.02em" }}>Simple. Transparent. Effective.</h2>
          </div>
          <div className="rc-grid-4" style={{ gap: 0, position: "relative" }}>
            <div style={{ position: "absolute", top: 28, left: "12.5%", right: "12.5%", height: 1, background: "linear-gradient(90deg, #5C9A2E, rgba(92,154,46,0.2))", zIndex: 0 }} />
            {[
              { num: "01", title: "Prep your device", body: "Back it up, wipe data, and remove SIM or memory cards." },
              { num: "02", title: "Find a drop-off", body: "Locate the nearest certified collection point using our map." },
              { num: "03", title: "Hand it over", body: "Drop off your device. We handle the rest, safely." },
              { num: "04", title: "See your impact", body: "Watch your CO₂ and resource savings update in real time." },
            ].map((step, i) => (
              <div key={i} className={`reveal delay-${i + 1}`} style={{ padding: "0 24px", textAlign: "center", position: "relative", zIndex: 1 }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#FFFFFF", border: "2px solid #5C9A2E", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontFamily: "JetBrains Mono, monospace", fontSize: 14, fontWeight: 700, color: "#4C8A1E" }}>{step.num}</div>
                <h4 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15, fontWeight: 600, color: "#1A2417", marginBottom: 8 }}>{step.title}</h4>
                <p style={{ fontSize: 13, color: "#6B7566", lineHeight: 1.65 }}>{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Facility spotlight ── */}
      <section style={{ background: "#EEF3E7", borderTop: "1px solid #D8DED0" }}>
        <div className="rc-grid-2" style={{ maxWidth: 1100, margin: "0 auto", padding: "80px clamp(16px,5vw,40px)", gap: 72, alignItems: "center" }}>
          <div className="reveal-left" style={{ borderRadius: 14, overflow: "hidden", position: "relative", aspectRatio: "16/10", boxShadow: "0 24px 64px rgba(0,0,0,0.18)" }}>
            <img src="/ewaste-facility.jpeg" alt="Certified e-waste recycling facility" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />
            <div style={{ position: "absolute", bottom: 16, left: 16, background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)", border: "1px solid rgba(92,154,46,0.3)", borderRadius: 7, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
              <span className="glow-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "#4C8A1E" }} />
              <span style={{ fontSize: 11.5, fontFamily: "JetBrains Mono, monospace", color: "#3D6B15", letterSpacing: "0.06em" }}>Certified Partner Facility</span>
            </div>
          </div>
          <div className="reveal-right">
            <div className="section-line" />
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#5C9A2E", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16 }}>Behind the scenes</div>
            <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(26px,5vw,38px)", fontWeight: 700, lineHeight: 1.08, marginBottom: 18, letterSpacing: "-0.02em", color: "#1A2417" }}>Real people,<br />responsible recycling.</h2>
            <p style={{ fontSize: 15, lineHeight: 1.75, color: "#5C6B54", marginBottom: 28 }}>
              Our certified partner facilities employ trained technicians who safely dismantle devices, recover precious metals, and ensure hazardous materials never reach landfill.
            </p>
            {["Data wiped before any processing begins", "Precious metals reclaimed — gold, copper, palladium", "Zero landfill policy across all partner sites"].map((point) => (
              <div key={point} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 14, fontSize: 14, color: "#3D4A38" }}>
                <svg width="18" height="18" viewBox="0 0 16 16" style={{ marginTop: 2, flexShrink: 0 }}>
                  <circle cx="8" cy="8" r="8" fill="rgba(124,179,66,0.15)" />
                  <path d="M4.5 8l2.5 2.5 4.5-5" stroke="#4C8A1E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
                {point}
              </div>
            ))}
            <Button variant="primary" style={{ marginTop: 20 }} onClick={() => onNavigate("recycle")}>See the full process →</Button>
          </div>
        </div>
      </section>

      {/* ── Social proof strip ── */}
      <section style={{ background: "#F7F9F4", borderTop: "1px solid #D8DED0", borderBottom: "1px solid #D8DED0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "56px clamp(16px,5vw,40px)" }}>
          <div className="reveal" style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 11, color: "#7A8672", letterSpacing: "0.14em", textTransform: "uppercase" }}>What recyclers say</div>
          </div>
          <div className="rc-grid-3" style={{ gap: 16 }}>
            {[
              { quote: "Dropped off three old laptops in one trip. The map was spot-on and the staff knew exactly what to do.", name: "Priya S.", location: "Agra, UP" },
              { quote: "I love seeing my CO₂ savings grow on the dashboard. Makes the effort feel real and rewarding.", name: "Rohan K.", location: "Delhi" },
              { quote: "Finally a service that handles batteries responsibly. I felt good knowing nothing went to landfill.", name: "Meera T.", location: "Noida, UP" },
            ].map((t, i) => (
              <div key={i} className={`reveal delay-${i + 1} rc-card`} style={{ padding: "24px 24px 20px", borderRadius: 12, background: "#FFFFFF", border: "1px solid #E1E7D9", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
                <div style={{ fontSize: 22, color: "#4C8A1E", marginBottom: 12, fontFamily: "Space Grotesk, sans-serif", lineHeight: 1 }}>"</div>
                <p style={{ fontSize: 14, color: "#5C6B54", lineHeight: 1.7, marginBottom: 18 }}>{t.quote}</p>
                <div style={{ display: "flex", gap: 10, alignItems: "center", borderTop: "1px solid #EDF1E6", paddingTop: 16 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #7CB342, #4C8A1E)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 11, color: "#fff", flexShrink: 0 }}>{t.name[0]}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#1A2417", fontFamily: "Space Grotesk, sans-serif" }}>{t.name}</div>
                    <div style={{ fontSize: 11, color: "#7A8672", marginTop: 2 }}>{t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section style={{ background: "#FFFFFF", borderTop: "1px solid #E1E7D9", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 200, background: "radial-gradient(ellipse, rgba(124,179,66,0.09) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div className="reveal" style={{ maxWidth: 1100, margin: "0 auto", padding: "72px clamp(16px,5vw,40px)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 28, position: "relative", zIndex: 1 }}>
          <div>
            <div className="section-line" />
            <h3 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(22px,4vw,30px)", fontWeight: 700, color: "#1A2417", letterSpacing: "-0.02em", marginBottom: 8 }}>Ready to recycle responsibly?</h3>
            <p style={{ fontSize: 15, color: "#5C6B54", fontFamily: "Inter, sans-serif" }}>Join 9,600 people already tracking their environmental impact.</p>
          </div>
          <div style={{ display: "flex", gap: 12 , color: 'black' }}>
            <Button variant="primary" size="lg" onClick={handleCTA}>Get started free →</Button>
            <Button variant="outline" size="lg" onClick={() => onNavigate("locator")}>Find a drop-off</Button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ background: "#EEF3E7", color: "#5C6B54", padding: "48px clamp(16px,5vw,40px) 32px", borderTop: "1px solid #D8DED0" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 40, flexWrap: "wrap", gap: 24 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4C8A1E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
                  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
                </svg>
                <span style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 16, color: "#1A2417" }}>EarthEco</span>
              </div>
              <p style={{ fontSize: 12.5, color: "#7A8672", maxWidth: 220, lineHeight: 1.7 }}>Responsible electronics recycling and pickup scheduling across India.</p>
              <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                {["IN", "🌱"].map((tag, i) => (
                  <span key={i} style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, padding: "3px 8px", border: "1px solid #D8DED0", borderRadius: 4, color: "#6B7566", background: "#FFFFFF" }}>{tag}</span>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 56 }}>
              {[
                { head: "Product", links: ["Dashboard", "How to Recycle", "Drop-off Locator", "Submit E-Waste"] },
                { head: "Support", links: ["Help Center", "Contact Us", "Privacy Policy"] },
              ].map((col) => (
                <div key={col.head}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#3D4A38", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14, fontFamily: "Inter, sans-serif" }}>{col.head}</div>
                  {col.links.map((l) => <div key={l} style={{ fontSize: 13, color: "#7A8672", marginBottom: 10, cursor: "pointer", fontFamily: "Inter, sans-serif", transition: "color 0.15s" }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = "#1A2417"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = "#7A8672"; }}
                  >{l}</div>)}
                </div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: "1px solid #D8DED0", paddingTop: 20, fontSize: 12, color: "#7A8672", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <span>© 2026 EarthEco — All rights reserved.</span>
            <div style={{ display: "flex", gap: 20 }}>
              {["Terms of Service", "Privacy Policy", "Cookie Policy"].map((l) => <span key={l} style={{ cursor: "pointer" }}>{l}</span>)}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
