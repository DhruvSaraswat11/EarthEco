"use client";

import { useApp } from "@/lib/AppContext";
import Button from "@/components/ui/Button";
import { useEffect, useState } from "react";

interface NavProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

export default function Navbar({ activePage, onNavigate }: NavProps) {
  const { loggedIn, logout, user } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const initials = (user?.name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    { id: "home",    label: "Home" },
    { id: "recycle", label: "How to Recycle" },
    { id: "locator", label: "Drop-off Locator" },
  ];

  const handleSubmit = () => {
    if (!loggedIn) { onNavigate("login"); return; }
    onNavigate("submit");
  };

  const go = (page: string) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <>
    <nav style={{
      background: scrolled ? "rgba(8,12,7,0.94)" : "#0B0F0A",
      color: "#F2EFE6",
      padding: "0 clamp(16px, 4vw, 40px)",
      height: 64,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 200,
      borderBottom: scrolled ? "1px solid #1A2016" : "1px solid transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      transition: "background 0.3s, border-color 0.3s, backdrop-filter 0.3s",
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <button
          onClick={() => onNavigate("home")}
          style={{
            fontFamily: "Space Grotesk, sans-serif",
            fontWeight: 700,
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            gap: 9,
            cursor: "pointer",
            background: "none",
            border: "none",
            color: "#F2EFE6",
            letterSpacing: "-0.01em",
            transition: "opacity 0.15s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.8"; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7CB342" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
            <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
          </svg>
          EarthEco
        </button>

        <div className="navbar-links" style={{ display: "flex", gap: 2, alignItems: "center" }}>
          {links.map((link) => {
            const isActive = activePage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                style={{
                  color: isActive ? "#F2EFE6" : "#6A7060",
                  background: isActive ? "rgba(124,179,66,0.08)" : "none",
                  border: isActive ? "1px solid rgba(124,179,66,0.15)" : "1px solid transparent",
                  fontSize: 13.5,
                  fontWeight: isActive ? 600 : 500,
                  letterSpacing: "0.01em",
                  padding: "6px 14px",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontFamily: "Inter, sans-serif",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.color = "#C8CFC0"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; } }}
                onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.color = "#6A7060"; e.currentTarget.style.background = "none"; } }}
              >
                {link.label}
              </button>
            );
          })}
          <button
            onClick={handleSubmit}
            style={{
              color: "#9ED15C",
              background: activePage === "submit" ? "rgba(124,179,66,0.1)" : "none",
              border: "1px solid transparent",
              fontSize: 13.5,
              fontWeight: 500,
              padding: "6px 14px",
              borderRadius: 6,
              cursor: "pointer",
              fontFamily: "Inter, sans-serif",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(124,179,66,0.08)"; }}
            onMouseLeave={(e) => { if (activePage !== "submit") e.currentTarget.style.background = "none"; }}
          >
            Submit E-Waste
          </button>
        </div>
      </div>

      {/* Right */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {loggedIn ? (
          <>
            <button
              onClick={() => onNavigate("dashboard")}
              className="navbar-right-labels"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: activePage === "dashboard" ? "rgba(124,179,66,0.12)" : "rgba(255,255,255,0.04)",
                border: "1px solid",
                borderColor: activePage === "dashboard" ? "rgba(124,179,66,0.3)" : "rgba(255,255,255,0.08)",
                borderRadius: 8,
                padding: "6px 14px 6px 8px",
                cursor: "pointer",
                color: "#F2EFE6",
                fontFamily: "Inter, sans-serif",
                fontSize: 13.5,
                fontWeight: 500,
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(124,179,66,0.25)"; }}
              onMouseLeave={(e) => { if (activePage !== "dashboard") e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
            >
              <div style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #7CB342, #5A8F28)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 11,
                fontFamily: "Space Grotesk, sans-serif",
              }}>{initials}</div>
              Dashboard
            </button>
            <button
              onClick={logout}
              className="navbar-right-labels"
              style={{
                background: "none",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 6,
                padding: "6px 14px",
                color: "#4A5444",
                fontSize: 13,
                cursor: "pointer",
                fontFamily: "Inter, sans-serif",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#7A8A70"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "#4A5444"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
            >
              Log out
            </button>
          </>
        ) : (
          <Button variant="primary" size="sm" onClick={() => onNavigate("login")}>Log In</Button>
        )}

        {/* Hamburger — mobile/tablet only */}
        <button
          className="navbar-toggle"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          )}
        </button>
      </div>
    </nav>

    {/* Mobile dropdown panel */}
    <div className={`navbar-mobile-panel${mobileOpen ? " open" : ""}`}>
      {links.map((link) => (
        <button
          key={link.id}
          onClick={() => go(link.id)}
          style={{
            color: activePage === link.id ? "#F2EFE6" : "#9CA596",
            background: activePage === link.id ? "rgba(124,179,66,0.1)" : "none",
            border: "none",
            borderRadius: 6,
            fontFamily: "Inter, sans-serif",
            fontWeight: activePage === link.id ? 600 : 500,
          }}
        >
          {link.label}
        </button>
      ))}
      <button
        onClick={() => { setMobileOpen(false); handleSubmit(); }}
        style={{ color: "#9ED15C", background: "none", border: "none", borderRadius: 6, fontFamily: "Inter, sans-serif", fontWeight: 500 }}
      >
        Submit E-Waste
      </button>
      {loggedIn ? (
        <>
          <button
            onClick={() => go("dashboard")}
            style={{ color: activePage === "dashboard" ? "#F2EFE6" : "#9CA596", background: "none", border: "none", borderRadius: 6, fontFamily: "Inter, sans-serif", fontWeight: 500 }}
          >
            Dashboard
          </button>
          <button
            onClick={() => { setMobileOpen(false); logout(); }}
            style={{ color: "#7A8A70", background: "none", border: "none", borderRadius: 6, fontFamily: "Inter, sans-serif", fontWeight: 500 }}
          >
            Log out
          </button>
        </>
      ) : (
        <button
          onClick={() => go("login")}
          style={{ color: "#9ED15C", background: "none", border: "none", borderRadius: 6, fontFamily: "Inter, sans-serif", fontWeight: 600 }}
        >
          Log In
        </button>
      )}
    </div>
    </>
  );
}
