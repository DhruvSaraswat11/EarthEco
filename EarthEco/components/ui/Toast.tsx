"use client";
import { useApp } from "@/lib/AppContext";

export default function Toast() {
  const { toastMsg, toastVisible, toastType } = useApp();
  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        right: 16,
        left: 16,
        margin: "0 auto",
        zIndex: 9999,
        background: toastType === "error" ? "#C0392B" : "#1B1F1C",
        color: "#F2EFE6",
        padding: "13px 20px",
        borderRadius: 7,
        fontSize: 14,
        fontFamily: "Inter, sans-serif",
        fontWeight: 500,
        boxShadow: "0 8px 32px rgba(0,0,0,0.35)",
        borderLeft: `3px solid ${toastType === "error" ? "#FF6B6B" : "#7CB342"}`,
        display: "flex",
        alignItems: "center",
        gap: 10,
        opacity: toastVisible ? 1 : 0,
        transform: toastVisible ? "translateY(0)" : "translateY(10px)",
        transition: "opacity 0.25s ease, transform 0.25s ease",
        pointerEvents: "none",
        maxWidth: 340,
        width: "fit-content",
      }}
    >
      {toastType === "error" ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="7" stroke="#FF6B6B" strokeWidth="1.5"/>
          <path d="M8 4v4M8 10.5v.5" stroke="#FF6B6B" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="7" stroke="#7CB342" strokeWidth="1.5"/>
          <path d="M4.5 8l2.5 2.5 4.5-5" stroke="#7CB342" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
      {toastMsg}
    </div>
  );
}
