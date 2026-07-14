import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Site from "@/models/Site";

export async function GET() {
  await connectDB();
  const sites = await Site.find({});
  return NextResponse.json({ sites });
}
