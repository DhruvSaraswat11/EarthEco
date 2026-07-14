"use client";

import { useState, useRef, useEffect } from "react";
import { useApp, AuthMode } from "@/lib/AppContext";

interface LoginPageProps {
  onNavigate: (page: string) => void;
}

type Step = "details" | "otp";

export default function LoginPage({ onNavigate }: LoginPageProps) {
  const { sendCode, verifyCode, resendCode, showToast } = useApp();
  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [authRequestId, setAuthRequestId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errors, setErrors] = useState<{ name?: string; email?: string; code?: string }>({});

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const validateDetails = () => {
    const e: typeof errors = {};
    if (mode === "signup" && !name.trim()) e.name = "Name is required.";
    if (!email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = "Enter a valid email.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSendCode = async () => {
    if (!validateDetails() || submitting) return;
    setSubmitting(true);
    const result = await sendCode(mode, email.trim(), name.trim());
    setSubmitting(false);
    if (result.ok && result.authRequestId) {
      setAuthRequestId(result.authRequestId);
      setStep("otp");
      setCode("");
      setResendCooldown(30);
    }
  };

  const handleVerify = async () => {
    if (!code.trim()) {
      setErrors((p) => ({ ...p, code: "Enter the 6-digit code." }));
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    const ok = await verifyCode(mode, email.trim(), code.trim(), authRequestId, name.trim());
    setSubmitting(false);
    if (ok) onNavigate("dashboard");
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    const result = await resendCode(authRequestId);
    if (result.ok && result.authRequestId) {
      setAuthRequestId(result.authRequestId);
      setResendCooldown(30);
    }
  };

  const codeInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (step === "otp") codeInputRef.current?.focus();
  }, [step]);

  const input = (err: boolean) => ({
    width: "100%",
    padding: "12px 16px",
    border: `1.5px solid ${err ? "#ef4444" : "#D8DFD1"}`,
    borderRadius: 8,
    fontSize: 14,
    fontFamily: "Inter, sans-serif",
    background: err ? "rgba(239,68,68,0.04)" : "#FFFFFF",
    color: "#1C2617",
    outline: "none",
    boxSizing: "border-box" as const,
    transition: "border-color 0.15s",
  });

  return (
    <div style={{
      minHeight: "100vh",
      background: "#F7F6F0",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Ambient glow */}
      <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: 600, height: 400, background: "radial-gradient(ellipse, rgba(124,179,66,0.10) 0%, transparent 70%)", pointerEvents: "none" }} />

      {/* Grid pattern */}
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "linear-gradient(rgba(124,179,66,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(124,179,66,0.05) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        pointerEvents: "none",
      }} />

      <div style={{ position: "relative", zIndex: 2, width: "100%", maxWidth: 420, padding: "0 24px" }}>
        {/* Back link */}
        <button
          onClick={() => (step === "otp" ? setStep("details") : onNavigate("home"))}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            color: "#6B7568",
            background: "none",
            border: "none",
            fontSize: 13,
            cursor: "pointer",
            marginBottom: 32,
            fontFamily: "Inter, sans-serif",
            transition: "color 0.15s",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5m0 0l7 7m-7-7l7-7"/></svg>
          {step === "otp" ? "Use a different email" : "Back to home"}
        </button>

        {/* Logo mark */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5C8F2E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
            </svg>
            <span style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 16, color: "#1C2617" }}>EarthEco</span>
          </div>
          <h1 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 28, fontWeight: 700, color: "#1C2617", letterSpacing: "-0.02em", margin: 0, lineHeight: 1.1 }}>
            {step === "otp" ? "Check your email" : mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ color: "#6B7568", fontSize: 14, marginTop: 8, fontFamily: "Inter, sans-serif" }}>
            {step === "otp"
              ? `Enter the 6-digit code we sent to ${email.trim()}.`
              : mode === "login" ? "Log in to track your recycling impact." : "Start tracking your recycling impact."}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "#FFFFFF",
          border: "1px solid #E4E7DD",
          borderRadius: 14,
          padding: "32px 28px",
          boxShadow: "0 24px 64px rgba(28,38,23,0.08)",
        }}>
          {step === "details" && (
            <>
              {/* Name (signup only) */}
              {mode === "signup" && (
                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, marginBottom: 7, color: "#6B7568", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "Inter, sans-serif" }}>Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: undefined })); }}
                    onKeyDown={(e) => e.key === "Enter" && handleSendCode()}
                    placeholder="Your name"
                    style={input(!!errors.name)}
                  />
                  {errors.name && <p style={{ color: "#ef4444", fontSize: 11.5, marginTop: 5, fontFamily: "Inter, sans-serif" }}>{errors.name}</p>}
                </div>
              )}

              {/* Email */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 600, marginBottom: 7, color: "#6B7568", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "Inter, sans-serif" }}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }}
                  onKeyDown={(e) => e.key === "Enter" && handleSendCode()}
                  placeholder="you@example.com"
                  style={input(!!errors.email)}
                />
                {errors.email && <p style={{ color: "#ef4444", fontSize: 11.5, marginTop: 5, fontFamily: "Inter, sans-serif" }}>{errors.email}</p>}
              </div>

              <button
                onClick={handleSendCode}
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  background: "linear-gradient(135deg, #7CB342, #5A8F28)",
                  border: "none",
                  borderRadius: 8,
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: submitting ? "default" : "pointer",
                  opacity: submitting ? 0.7 : 1,
                  fontFamily: "Inter, sans-serif",
                  letterSpacing: "0.01em",
                  transition: "opacity 0.15s",
                }}
              >
                {submitting ? "Sending code…" : "Send me a code"}
              </button>

              <p style={{ textAlign: "center", fontSize: 12.5, color: "#6B7568", marginTop: 18, fontFamily: "Inter, sans-serif" }}>
                {mode === "login" ? (
                  <>New here?{" "}
                    <button onClick={() => { setMode("signup"); setErrors({}); }} style={{ color: "#5C8F2E", fontWeight: 600, background: "none", border: "none", cursor: "pointer", fontSize: 12.5 }}>Create a free account</button>
                  </>
                ) : (
                  <>Already have an account?{" "}
                    <button onClick={() => { setMode("login"); setErrors({}); }} style={{ color: "#5C8F2E", fontWeight: 600, background: "none", border: "none", cursor: "pointer", fontSize: 12.5 }}>Log in</button>
                  </>
                )}
              </p>
            </>
          )}

          {step === "otp" && (
            <>
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 600, marginBottom: 7, color: "#6B7568", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "Inter, sans-serif" }}>6-digit code</label>
                <input
                  ref={codeInputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setErrors((p) => ({ ...p, code: undefined })); }}
                  onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                  placeholder="123456"
                  style={{ ...input(!!errors.code), letterSpacing: "0.3em", fontSize: 20, textAlign: "center" }}
                />
                {errors.code && <p style={{ color: "#ef4444", fontSize: 11.5, marginTop: 5, fontFamily: "Inter, sans-serif" }}>{errors.code}</p>}
              </div>

              <button
                onClick={handleVerify}
                disabled={submitting}
                style={{
                  width: "100%",
                  padding: "12px",
                  background: "linear-gradient(135deg, #7CB342, #5A8F28)",
                  border: "none",
                  borderRadius: 8,
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: submitting ? "default" : "pointer",
                  opacity: submitting ? 0.7 : 1,
                  fontFamily: "Inter, sans-serif",
                  letterSpacing: "0.01em",
                  transition: "opacity 0.15s",
                }}
              >
                {submitting ? "Verifying…" : mode === "login" ? "Verify & log in" : "Verify & create account"}
              </button>

              <p style={{ textAlign: "center", fontSize: 12.5, color: "#6B7568", marginTop: 18, fontFamily: "Inter, sans-serif" }}>
                Didn&apos;t get it?{" "}
                <button
                  onClick={handleResend}
                  disabled={resendCooldown > 0}
                  style={{
                    color: resendCooldown > 0 ? "#A9B0A0" : "#5C8F2E",
                    fontWeight: 600,
                    background: "none",
                    border: "none",
                    cursor: resendCooldown > 0 ? "default" : "pointer",
                    fontSize: 12.5,
                  }}
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                </button>
              </p>
            </>
          )}
        </div>

        {/* Trust badges */}
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 24 }}>
          {[
            { icon: "🔒", text: "TLS 1.3 encrypted" },
            { icon: "🛡", text: "No passwords stored" },
          ].map((b) => (
            <div key={b.text} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "#6B7568", fontFamily: "Inter, sans-serif" }}>
              <span>{b.icon}</span>{b.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}