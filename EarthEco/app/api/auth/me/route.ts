import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getUserIdFromRequest } from "@/lib/auth";
import { publicUser } from "@/lib/serialize";

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ user: null });

  await connectDB();
  const user = await User.findById(userId);
  if (!user) return NextResponse.json({ user: null });

  return NextResponse.json({ user: publicUser(user) });
}
