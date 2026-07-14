import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User, { levelForXp } from "@/models/User";
import Submission from "@/models/Submission";
import { getUserIdFromRequest } from "@/lib/auth";

function initialsOf(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  const days = Math.floor(seconds / 86400);
  if (days >= 14) return `${Math.floor(days / 7)} weeks ago`;
  if (days >= 7) return "1 week ago";
  if (days >= 1) return `${days} day${days > 1 ? "s" : ""} ago`;
  const hours = Math.floor(seconds / 3600);
  if (hours >= 1) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  return "just now";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

  await connectDB();

  const me = await User.findById(userId);
  if (!me) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

  const submissions = await Submission.find({ userId }).sort({ createdAt: -1 });

  // --- Leaderboard: top 5 by devices recycled, plus "you" if outside top 5 ---
  const topUsers = await User.find({}).sort({ devicesCount: -1, xp: -1 }).limit(5);
  const maxDevices = Math.max(topUsers[0]?.devicesCount ?? 1, 1);
  const meInTop = topUsers.some((u) => u._id.toString() === userId);
  const leaderboardRows = topUsers.map((u, i) => ({
    rank: i + 1,
    name: u._id.toString() === userId ? `${u.name} (You)` : u.name,
    initials: initialsOf(u.name),
    devices: u.devicesCount,
    pct: Math.round((u.devicesCount / maxDevices) * 100),
    isMe: u._id.toString() === userId,
  }));
  if (!meInTop) {
    const rank = 1 + (await User.countDocuments({ devicesCount: { $gt: me.devicesCount } }));
    leaderboardRows.push({
      rank,
      name: `${me.name} (You)`,
      initials: initialsOf(me.name),
      devices: me.devicesCount,
      pct: Math.round((me.devicesCount / maxDevices) * 100),
      isMe: true,
    });
  }

  // --- Recent activity, derived from the user's own recent submissions ---
  const activity = submissions.slice(0, 4).map((s) => {
    if (s.status === "recycled") {
      return {
        type: "recycle",
        text: `${s.category} recycled — ${s.weightKg}kg saved`,
        sub: "Impact tracked",
        time: timeAgo(s.createdAt),
      };
    }
    if (s.type === "dropoff") {
      return {
        type: "confirm",
        text: `Drop-off scheduled at ${s.siteName ?? "selected site"}`,
        sub: "Confirmation sent",
        time: timeAgo(s.createdAt),
      };
    }
    return {
      type: "submit",
      text: `${[s.brand, s.model].filter(Boolean).join(" ") || s.category} submitted`,
      sub: "Awaiting worker assignment",
      time: timeAgo(s.createdAt),
    };
  });

  // --- Monthly chart: this user's recycled weight, current calendar year ---
  const year = new Date().getFullYear();
  const monthlyTotals = new Array(12).fill(0);
  for (const s of submissions) {
    if (s.createdAt.getFullYear() === year) {
      monthlyTotals[s.createdAt.getMonth()] += s.weightKg;
    }
  }
  const monthlyData = MONTHS.map((month, i) => ({ month, kg: Math.round(monthlyTotals[i] * 10) / 10 }));

  // --- Upcoming pickups: anything not yet recycled ---
  const upcomingPickups = submissions
    .filter((s) => s.status !== "recycled")
    .slice(0, 5)
    .map((s) => ({
      item: [s.brand, s.model].filter(Boolean).join(" ") || s.category,
      location: s.siteName ?? s.location ?? "Location pending",
      date: s.scheduledDate ?? "Awaiting worker assignment",
      status: s.status,
    }));

  // --- Full device history for the History tab ---
  const deviceHistory = submissions.map((s) => ({
    device: [s.brand, s.model].filter(Boolean).join(" ") || s.category,
    category: s.category,
    weight: `${s.weightKg} kg`,
    co2: `${s.co2Kg} kg`,
    date: s.createdAt.toISOString().slice(0, 10),
    status: s.status === "recycled" ? "Recycled" : s.status === "scheduled" ? "Scheduled" : "Pending",
  }));

  const { level, xpIntoLevel, xpForNextLevel } = levelForXp(me.xp);
  const myRank = leaderboardRows.find((r) => r.isMe)?.rank ?? null;

  return NextResponse.json({
    stats: {
      kgRecycled: me.kgRecycled,
      co2Saved: me.co2Saved,
      treesSaved: Math.round(me.co2Saved / 40),
      devicesCount: me.devicesCount,
    },
    level,
    xp: me.xp,
    xpIntoLevel,
    xpForNextLevel,
    rank: myRank,
    leaderboard: leaderboardRows,
    activity,
    monthlyData,
    upcomingPickups,
    deviceHistory,
  });
}
