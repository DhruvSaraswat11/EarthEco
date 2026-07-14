import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Site from "@/models/Site";
import User from "@/models/User";

const SITES = [
  { name: "GreenLoop Hub — Sadar Bazaar", address: "Sadar Bazaar, Agra, UP", lat: 27.192, lng: 78.005, hours: "9 AM – 7 PM" },
  { name: "EcoCycle Point — Civil Lines", address: "Civil Lines, Agra, UP", lat: 27.1995, lng: 78.025, hours: "8 AM – 6 PM" },
  { name: "TechReturn Centre — Taj Nagri", address: "Taj Nagri, Agra, UP", lat: 27.165, lng: 78.045, hours: "10 AM – 8 PM" },
  { name: "CircuitBack Depot — Shahganj", address: "Shahganj, Agra, UP", lat: 27.155, lng: 77.98, hours: "9 AM – 5 PM" },
];

const DEMO_USERS = [
  { name: "Priya Sharma", email: "demo.priya@recircuit.app", devicesCount: 28, kgRecycled: 60, co2Saved: 180, xp: 1400 },
  { name: "Rohan Kapoor", email: "demo.rohan@recircuit.app", devicesCount: 24, kgRecycled: 51, co2Saved: 150, xp: 1200 },
  { name: "Meera Tiwari", email: "demo.meera@recircuit.app", devicesCount: 15, kgRecycled: 32, co2Saved: 95, xp: 750 },
  { name: "Sahil Deshmukh", email: "demo.sahil@recircuit.app", devicesCount: 11, kgRecycled: 22, co2Saved: 68, xp: 550 },
];

async function seed() {
  await connectDB();

  const siteCount = await Site.countDocuments();
  if (siteCount === 0) {
    await Site.insertMany(SITES);
  }

  let createdUsers = 0;
  for (const u of DEMO_USERS) {
    const exists = await User.findOne({ email: u.email });
    if (!exists) {
      await User.create({ ...u, isDemo: true });
      createdUsers++;
    }
  }

  return { sitesSeeded: siteCount === 0 ? SITES.length : 0, usersSeeded: createdUsers };
}

export async function GET() {
  const result = await seed();
  return NextResponse.json({ ok: true, ...result });
}

export async function POST() {
  const result = await seed();
  return NextResponse.json({ ok: true, ...result });
}
