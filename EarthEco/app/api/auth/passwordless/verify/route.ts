import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { signToken, AUTH_COOKIE } from "@/lib/auth";
import { publicUser } from "@/lib/serialize";
import { getScalekit } from "@/lib/scalekit";
import { ScalekitServerException } from "@scalekit-sdk/node";

export async function POST(request: NextRequest) {
  try {
    const { email, code, authRequestId, name, mode } = await request.json();

    if (!email?.trim() || !code?.trim() || !authRequestId) {
      return NextResponse.json({ error: "Missing verification details. Please request a new code." }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();

    const verifyResponse = await getScalekit().passwordless.verifyPasswordlessEmail(
      { code: code.trim() },
      authRequestId
    );

    if (verifyResponse.email.toLowerCase() !== cleanEmail) {
      return NextResponse.json({ error: "This code was issued for a different email address." }, { status: 400 });
    }

    await connectDB();

    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      if (mode === "login") {
        // Account must have been removed between the send and verify steps.
        return NextResponse.json({ error: "No account found with that email. Try creating one instead." }, { status: 404 });
      }
      user = await User.create({ name: name?.trim() || cleanEmail.split("@")[0], email: cleanEmail });
    }

    const token = signToken(user._id.toString());
    const res = NextResponse.json({ user: publicUser(user) });
    res.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (err) {
    if (err instanceof ScalekitServerException) {
      if (err.httpStatus === 429) {
        return NextResponse.json({ error: "Too many attempts. Please request a new code." }, { status: 429 });
      }
      return NextResponse.json({ error: "That code is invalid or has expired. Please request a new one." }, { status: 400 });
    }
    console.error("passwordless verify error:", err);
    return NextResponse.json({ error: "Something went wrong verifying your code." }, { status: 500 });
  }
}
