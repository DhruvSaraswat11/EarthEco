"use client";

import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from "react";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  kgRecycled: number;
  co2Saved: number;
  devicesCount: number;
  xp: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
}

export type AuthMode = "login" | "signup";

export interface SendCodeResult {
  ok: boolean;
  authRequestId?: string;
}

interface AppContextType {
  loggedIn: boolean;
  user: PublicUser | null;
  authLoading: boolean;
  /** Step 1: emails the user a one-time code via Scalekit passwordless auth. */
  sendCode: (mode: AuthMode, email: string, name?: string) => Promise<SendCodeResult>;
  /** Step 2: verifies the code with Scalekit and, on success, logs the user in. */
  verifyCode: (mode: AuthMode, email: string, code: string, authRequestId: string, name?: string) => Promise<boolean>;
  /** Requests a fresh code using the same auth request (e.g. "Didn't get it? Resend"). */
  resendCode: (authRequestId: string) => Promise<SendCodeResult>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  showToast: (msg: string, type?: "success" | "error") => void;
  toastMsg: string;
  toastVisible: boolean;
  toastType: "success" | "error";
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState("");
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToastMsg(msg);
    setToastType(type);
    setToastVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToastVisible(false), 3000);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    }
  }, []);

  // Restore session on first load (e.g. after a page refresh).
  useEffect(() => {
    (async () => {
      await refreshUser();
      setAuthLoading(false);
    })();
  }, [refreshUser]);

  const sendCode = useCallback(async (mode: AuthMode, email: string, name?: string): Promise<SendCodeResult> => {
    if (!email.trim()) {
      showToast("Please enter your email.", "error");
      return { ok: false };
    }
    if (mode === "signup" && !name?.trim()) {
      showToast("Please enter your name.", "error");
      return { ok: false };
    }
    try {
      const res = await fetch("/api/auth/passwordless/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not send a login code.", "error");
        return { ok: false };
      }
      showToast(`We sent a code to ${email}.`, "success");
      return { ok: true, authRequestId: data.authRequestId };
    } catch {
      showToast("Network error. Is the backend reachable?", "error");
      return { ok: false };
    }
  }, [showToast]);

  const verifyCode = useCallback(async (
    mode: AuthMode,
    email: string,
    code: string,
    authRequestId: string,
    name?: string
  ): Promise<boolean> => {
    if (!code.trim()) {
      showToast("Please enter the code we sent you.", "error");
      return false;
    }
    try {
      const res = await fetch("/api/auth/passwordless/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, authRequestId, name, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not verify that code.", "error");
        return false;
      }
      setUser(data.user);
      showToast(mode === "signup" ? "Account created — welcome to ReCircuit!" : "Logged in successfully!", "success");
      return true;
    } catch {
      showToast("Network error. Is the backend reachable?", "error");
      return false;
    }
  }, [showToast]);

  const resendCode = useCallback(async (authRequestId: string): Promise<SendCodeResult> => {
    try {
      const res = await fetch("/api/auth/passwordless/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authRequestId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not resend the code.", "error");
        return { ok: false };
      }
      showToast("Sent a new code.", "success");
      return { ok: true, authRequestId: data.authRequestId };
    } catch {
      showToast("Network error. Is the backend reachable?", "error");
      return { ok: false };
    }
  }, [showToast]);

  const logout = useCallback(() => {
    setUser(null);
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    showToast("Logged out successfully.", "success");
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        loggedIn: !!user,
        user,
        authLoading,
        sendCode,
        verifyCode,
        resendCode,
        logout,
        refreshUser,
        showToast,
        toastMsg,
        toastVisible,
        toastType,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
