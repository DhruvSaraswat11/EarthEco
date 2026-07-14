"use client";

import { useState, useEffect } from "react";
import { useApp } from "@/lib/AppContext";
import Button from "@/components/ui/Button";

interface LeaderboardRow { rank: number; name: string; initials: string; devices: number; pct: number; isMe: boolean; }
interface ActivityItem { type: string; text: string; sub: string; time: string; }
interface MonthlyPoint { month: string; kg: number; }
interface UpcomingPickup { item: string; location: string; date: string; status: string; }
interface DeviceHistoryRow { device: string; category: string; weight: string; co2: string; date: string; status: string; }

interface DashboardData {
  stats: { kgRecycled: number; co2Saved: number; treesSaved: number; devicesCount: number };
  level: number;
  xp: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  rank: number | null;
  leaderboard: LeaderboardRow[];
  activity: ActivityItem[];
  monthlyData: MonthlyPoint[];
  upcomingPickups: UpcomingPickup[];
  deviceHistory: DeviceHistoryRow[];
}

const icons = {
  kg: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7CB342" strokeWidth="2"><path d="M3 17h18M3 17a2 2 0 01-2-2v-1a2 2 0 012-2h18a2 2 0 012 2v1a2 2 0 01-2 2M3 17l1.5-9h15L21 17"/></svg>,
  co2: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7CB342" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M9 12s1 2 3 2 3-2 3-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>,
  trees: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7CB342" strokeWidth="2"><path d="M12 2L8 9h3l-3 7h8l-3-7h3z"/><path d="M12 16v6"/></svg>,
  devices: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7CB342" strokeWidth="2"><rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/></svg>,
};

export default function DashboardPage() {
  const { showToast, user, loggedIn, authLoading } = useApp();
  const [activeTab, setActiveTab] = useState<"overview" | "history">("overview");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!loggedIn) { setLoading(false); return; }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/dashboard");
        const json = await res.json();
        if (!cancelled && res.ok) setData(json);
      } catch {
        if (!cancelled) showToast("Could not load dashboard data.", "error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [loggedIn, showToast]);

  if (!authLoading && !loggedIn) {
    return (
      <div style={{ minHeight: "80vh", background: "#F8FAF7", display: "flex", alignItems: "center", justifyContent: "center", color: "#1F2937" }}>
        <p style={{ color: "#5F6B5C", fontFamily: "Inter, sans-serif" }}>Log in to see your dashboard.</p>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div style={{ minHeight: "80vh", background: "#F8FAF7", display: "flex", alignItems: "center", justifyContent: "center", color: "#5F6B5C", fontFamily: "Inter, sans-serif" }}>
        Loading your impact…
      </div>
    );
  }

  const stats = [
    { label: "Kg Recycled", value: data.stats.kgRecycled.toFixed(1), unit: "kg", delta: `${data.monthlyData[new Date().getMonth()]?.kg ?? 0} kg this month`, icon: icons.kg },
    { label: "CO₂ Saved", value: data.stats.co2Saved.toFixed(1), unit: "kg", delta: "all time", icon: icons.co2 },
    { label: "Trees Saved", value: String(data.stats.treesSaved), unit: "eq.", delta: "equiv.", icon: icons.trees },
    { label: "Devices", value: String(data.stats.devicesCount), unit: "total", delta: "all time", icon: icons.devices },
  ];

  const maxKg = Math.max(...data.monthlyData.map((d) => d.kg), 1);
  const curMonthIdx = new Date().getMonth();
  const firstName = user?.name?.split(" ")[0] ?? "there";

  const statusColor = (s: string) => s === "Recycled" ? "#7CB342" : s === "Scheduled" ? "#3B82F6" : "#F59E0B";
  const activityIcon = (t: string) => {
    if (t === "submit") return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7CB342" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>;
    if (t === "confirm") return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>;
    if (t === "badge") return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>;
    return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7CB342" strokeWidth="2"><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>;
  };

  const card = (children: React.ReactNode, style?: React.CSSProperties) => (
    <div style={{ background: "#FFFFFF", border: "1px solid #EDF5E8", borderRadius: 12, overflow: "hidden", ...style }}>{children}</div>
  );
  const cardHead = (title: string, badge?: string) => (
    <div style={{ padding: "18px 24px", borderBottom: "1px solid #DCE5D8", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <span style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 15, fontWeight: 600, color: "#4A5A45" }}>{title}</span>
      {badge && <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", background: "rgba(124,179,66,0.12)", color: "#7CB342", padding: "3px 9px", borderRadius: 4, border: "1px solid rgba(124,179,66,0.2)" }}>{badge}</span>}
    </div>
  );

  return (
   <div className="page-enter" style={{ background: "#F8FAF7", minHeight: "100vh", color: "#1F2937" }}>
      {/* Header */}
      <div className="page-banner" style={{ padding: "40px clamp(16px,5vw,40px) 32px" }}>
        <div className="inner-content">
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10.5, color: "#7A8775", letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 10 }}>// impact dashboard</div>
              <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(22px,5vw,30px)", fontWeight: 700, color: "#1F2937", lineHeight: 1.1, letterSpacing: "-0.02em" }}>Welcome back, {firstName}</h2>
              <p style={{ color: "#7A8775", marginTop: 6, fontSize: 13.5, fontFamily: "Inter, sans-serif" }}>Every device you recycle makes a measurable difference.</p>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              {/* Rank badge */}
              <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 10, padding: "12px 18px", textAlign: "center" }}>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9.5, color: "#7A8775", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 5 }}>Rank</div>
                <div style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 22, fontWeight: 700, color: "#7CB342", lineHeight: 1 }}>{data.rank ? `#${data.rank}` : "—"}</div>
                <div style={{ fontSize: 11, color: "#7A8775", marginTop: 4, fontFamily: "Inter, sans-serif" }}>Community</div>
              </div>
              <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 10, padding: "12px 18px", textAlign: "center" }}>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9.5, color: "#7A8775", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 5 }}>Level</div>
                <div style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 22, fontWeight: 700, color: "#1F2937", lineHeight: 1 }}>{data.level}</div>
                <div style={{ fontSize: 11, color: "#7CB342", marginTop: 4, fontFamily: "Inter, sans-serif" }}>Eco Warrior</div>
              </div>
              {/* XP bar */}
              <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 10, padding: "12px 18px", minWidth: 140 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9.5, color: "#7A8775", letterSpacing: "0.08em", textTransform: "uppercase" }}>XP to Lv.{data.level + 1}</span>
                  <span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, color: "#7CB342" }}>{data.xpIntoLevel}/{data.xpForNextLevel}</span>
                </div>
                <div style={{ height: 6, background: "#E4E9DD", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.round((data.xpIntoLevel / data.xpForNextLevel) * 100)}%`, background: "linear-gradient(90deg, #7CB342, #9ED15C)", borderRadius: 3 }} />
                </div>
                <div style={{ fontSize: 11, color: "#7A8775", marginTop: 6, fontFamily: "Inter, sans-serif" }}>{data.xpForNextLevel - data.xpIntoLevel} XP remaining</div>
              </div>
            </div>
          </div>

          {/* Tab bar */}
          <div style={{ display: "flex", gap: 2, marginTop: 24 }}>
            {(["overview", "history"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: "8px 18px",
                  background: activeTab === tab ? "rgba(124,179,66,0.1)" : "none",
                  border: "1px solid",
                  borderColor: activeTab === tab ? "rgba(124,179,66,0.25)" : "transparent",
                  borderRadius: 7,
                  color: activeTab === tab ? "#9ED15C" : "#7A8775",
                  fontSize: 13,
                  fontWeight: activeTab === tab ? 600 : 500,
                  cursor: "pointer",
                  fontFamily: "Inter, sans-serif",
                  textTransform: "capitalize",
                  transition: "all 0.15s",
                }}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px clamp(16px,5vw,40px) 64px" }}>
        {activeTab === "overview" && (
          <>
            {/* Stat cards */}
            <div className="rc-grid-4" style={{ gap: 12, marginBottom: 20 }}>
              {stats.map((s) => (
                <div key={s.label} style={{ background: "#FFFFFF", border: "1px solid #EDF5E8", borderRadius: 12, padding: "22px 20px", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "linear-gradient(90deg, #7CB342 0%, transparent 100%)" }} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(124,179,66,0.08)", border: "1px solid rgba(124,179,66,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>{s.icon}</div>
                    <span style={{ fontSize: 11, color: "#7CB342", fontFamily: "JetBrains Mono, monospace", letterSpacing: "0.04em" }}>{s.delta}</span>
                  </div>
                  <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "#7A8775", marginBottom: 6 }}>{s.label}</div>
                  <div style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: 30, fontWeight: 700, color: "#1F2937", display: "flex", alignItems: "baseline", gap: 4, lineHeight: 1 }}>
                    {s.value}<span style={{ fontSize: 13, fontWeight: 500, color: "#7A8775" }}>{s.unit}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Main grid row 1 */}
            <div className="rc-grid-1_5" style={{ gap: 12, marginBottom: 12 }}>
              {/* Monthly chart */}
              {card(
                <>
                  {cardHead("Monthly Recycling", String(new Date().getFullYear()))}
                  <div style={{ padding: "24px 24px 20px" }}>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 100 }}>
                      {data.monthlyData.map((d, i) => {
                        const pct = (d.kg / maxKg) * 100;
                        const isCur = i === curMonthIdx;
                        return (
                          <div key={d.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                            <div style={{ width: "100%", height: `${pct}%`, background: isCur ? "#7CB342" : "#E5E7EB", borderRadius: "3px 3px 0 0", minHeight: 4, position: "relative", transition: "background 0.15s" }}>
                              {isCur && <div style={{ position: "absolute", top: -22, left: "50%", transform: "translateX(-50%)", background: "#7CB342", color: "#F8FAF7", fontSize: 9, fontWeight: 700, padding: "2px 5px", borderRadius: 3, fontFamily: "JetBrains Mono, monospace", whiteSpace: "nowrap" }}>{d.kg}kg</div>}
                            </div>
                            <span style={{ fontSize: 9, color: isCur ? "#7CB342" : "#CBD8C7", fontFamily: "JetBrains Mono, monospace", letterSpacing: "0.02em" }}>{d.month}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Upcoming pickups */}
              {card(
                <>
                  {cardHead("Upcoming Pickups")}
                  <div style={{ padding: "8px 0" }}>
                    {data.upcomingPickups.length === 0 && (
                      <div style={{ padding: "18px 24px", fontSize: 12.5, color: "#7A8775", fontFamily: "Inter, sans-serif" }}>Nothing scheduled yet.</div>
                    )}
                    {data.upcomingPickups.map((p, i) => (
                      <div key={i} style={{ padding: "14px 24px", borderBottom: i < data.upcomingPickups.length - 1 ? "1px solid #FFFFFF" : "none" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                          <span style={{ fontSize: 13.5, fontWeight: 600, color: "#4A5A45", fontFamily: "Inter, sans-serif" }}>{p.item}</span>
                          <span style={{ fontSize: 10, fontFamily: "JetBrains Mono, monospace", padding: "2px 7px", borderRadius: 4, background: p.status === "scheduled" ? "rgba(124,179,66,0.12)" : "rgba(245,158,11,0.1)", color: p.status === "scheduled" ? "#7CB342" : "#F59E0B", border: `1px solid ${p.status === "scheduled" ? "rgba(124,179,66,0.2)" : "rgba(245,158,11,0.15)"}`, textTransform: "capitalize" }}>{p.status}</span>
                        </div>
                        <div style={{ fontSize: 11.5, color: "#7A8775", marginBottom: 3, fontFamily: "Inter, sans-serif" }}>{p.location}</div>
                        <div style={{ fontSize: 11, color: "#CBD8C7", fontFamily: "JetBrains Mono, monospace" }}>{p.date}</div>
                      </div>
                    ))}
                    <div style={{ padding: "12px 24px" }}>
                      <button onClick={() => showToast("Head to the Drop-off Locator to schedule a new pickup.")} style={{ fontSize: 12.5, color: "#7CB342", background: "none", border: "none", cursor: "pointer", fontFamily: "Inter, sans-serif", fontWeight: 500 }}>+ Schedule new pickup</button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Main grid row 2 */}
            <div className="rc-grid-1_3" style={{ gap: 12, marginBottom: 12 }}>
              {/* Leaderboard */}
              {card(
                <>
                  {cardHead("Community Leaderboard", "Live")}
                  <div style={{ padding: "6px 0" }}>
                    {data.leaderboard.map((row) => (
                      <div key={row.rank} style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 24px", background: row.isMe ? "rgba(124,179,66,0.04)" : "transparent", borderLeft: row.isMe ? "2px solid #7CB342" : "2px solid transparent" }}>
                        <div style={{ fontFamily: "JetBrains Mono, monospace", fontWeight: 700, fontSize: 12, color: row.rank <= 3 ? "#F59E0B" : "#CBD8C7", width: 20, textAlign: "center" }}>{String(row.rank).padStart(2, "0")}</div>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: row.isMe ? "linear-gradient(135deg, #7CB342, #5A8F28)" : "#E8F1E4", color: row.isMe ? "#fff" : "#5F6B5C", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif", flexShrink: 0 }}>{row.initials}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13.5, fontWeight: row.isMe ? 600 : 500, color: row.isMe ? "#4A5A45" : "#667366", fontFamily: "Inter, sans-serif" }}>{row.name}</div>
                          <div style={{ fontSize: 11, color: "#CBD8C7", fontFamily: "Inter, sans-serif", marginTop: 2 }}>{row.devices} devices</div>
                        </div>
                        <div style={{ width: 64, height: 4, background: "#DCE5D8", borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ height: "100%", background: row.isMe ? "#7CB342" : "#CBD8C7", width: `${row.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Activity feed */}
              {card(
                <>
                  {cardHead("Recent Activity")}
                  <div style={{ padding: "6px 0" }}>
                    {data.activity.length === 0 && (
                      <div style={{ padding: "18px 24px", fontSize: 12.5, color: "#7A8775", fontFamily: "Inter, sans-serif" }}>Nothing yet — submit your first device to get started.</div>
                    )}
                    {data.activity.map((a, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 22px", borderBottom: i < data.activity.length - 1 ? "1px solid #FFFFFF" : "none" }}>
                        <div style={{ width: 28, height: 28, borderRadius: 7, background: "#F3F6F1", border: "1px solid #EDF5E8", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>{activityIcon(a.type)}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, color: "#667366", fontWeight: 500, fontFamily: "Inter, sans-serif" }}>{a.text}</div>
                          <div style={{ fontSize: 11, color: "#CBD8C7", marginTop: 2, fontFamily: "Inter, sans-serif" }}>{a.sub}</div>
                        </div>
                        <div style={{ fontSize: 10.5, color: "#EDF5E8", fontFamily: "JetBrains Mono, monospace", flexShrink: 0, marginTop: 3 }}>{a.time}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Did you know */}
            <div style={{ marginTop: 12, background: "linear-gradient(135deg, rgba(124,179,66,0.06) 0%, rgba(124,179,66,0.02) 100%)", border: "1px solid rgba(124,179,66,0.12)", borderRadius: 12, padding: "20px 24px", display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(124,179,66,0.1)", border: "1px solid rgba(124,179,66,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#7CB342"><path d="M13 2L3 14h7l-1 8 11-12h-7l1-8z"/></svg>
              </div>
              <div>
                <div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 9.5, color: "#7CB342", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Did you know?</div>
                <p style={{ fontSize: 13.5, lineHeight: 1.6, color: "#5F6B5C", fontFamily: "Inter, sans-serif" }}>One tonne of e-waste contains more gold than one tonne of mined gold ore. By recycling, you help recover precious metals that would otherwise be lost forever.</p>
              </div>
            </div>
          </>
        )}

        {activeTab === "history" && (
          card(
            <>
              {cardHead("Device History")}
              {data.deviceHistory.length === 0 ? (
                <div style={{ padding: "24px", fontSize: 13, color: "#7A8775", fontFamily: "Inter, sans-serif" }}>
                  No devices submitted yet. <Button variant="outline" size="sm" onClick={() => showToast("Use the navbar to submit e-waste.")} style={{ marginLeft: 8 }}>Submit one</Button>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#F3F6F1" }}>
                        {["Device", "Category", "Weight", "CO₂ Saved", "Date", "Status"].map((h) => (
                          <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 10, fontFamily: "JetBrains Mono, monospace", color: "#7A8775", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600, borderBottom: "1px solid #DCE5D8" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.deviceHistory.map((row, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #FFFFFF" }}>
                          <td style={{ padding: "14px 20px", fontSize: 13.5, color: "#4A5A45", fontFamily: "Inter, sans-serif", fontWeight: 500 }}>{row.device}</td>
                          <td style={{ padding: "14px 20px", fontSize: 12, color: "#5F6B5C", fontFamily: "Inter, sans-serif" }}>{row.category}</td>
                          <td style={{ padding: "14px 20px", fontSize: 12, color: "#5F6B5C", fontFamily: "JetBrains Mono, monospace" }}>{row.weight}</td>
                          <td style={{ padding: "14px 20px", fontSize: 12, color: "#7CB342", fontFamily: "JetBrains Mono, monospace" }}>{row.co2}</td>
                          <td style={{ padding: "14px 20px", fontSize: 12, color: "#7A8775", fontFamily: "JetBrains Mono, monospace" }}>{row.date}</td>
                          <td style={{ padding: "14px 20px" }}>
                            <span style={{ fontSize: 10.5, padding: "3px 9px", borderRadius: 4, background: `${statusColor(row.status)}18`, color: statusColor(row.status), fontFamily: "JetBrains Mono, monospace", border: `1px solid ${statusColor(row.status)}30`, textTransform: "uppercase", letterSpacing: "0.05em" }}>{row.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
}
