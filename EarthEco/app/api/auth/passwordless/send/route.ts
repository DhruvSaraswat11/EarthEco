import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getScalekit, PASSWORDLESS_TEMPLATE } from "@/lib/scalekit";
import { ScalekitServerException } from "@scalekit-sdk/node";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const { email, name, mode } = await request.json();

    if (!email?.trim() || !emailRegex.test(email.trim())) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (mode !== "login" && mode !== "signup") {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    if (mode === "signup" && !name?.trim()) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();

    await connectDB();
    const existing = await User.findOne({ email: cleanEmail });

    if (mode === "signup" && existing) {
      return NextResponse.json(
        { error: "An account with that email already exists. Try logging in instead." },
        { status: 409 }
      );
    }
    if (mode === "login" && !existing) {
      return NextResponse.json(
        { error: "No account found with that email. Try creating one instead." },
        { status: 404 }
      );
    }

    const sendResponse = await getScalekit().passwordless.sendPasswordlessEmail(cleanEmail, {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      template: (mode === "signup" ? PASSWORDLESS_TEMPLATE.SIGNUP : PASSWORDLESS_TEMPLATE.SIGNIN) as any,
      expiresIn: 300,
    });

    return NextResponse.json({
      authRequestId: sendResponse.authRequestId,
      expiresIn: sendResponse.expiresIn,
    });
  } catch (err) {
  console.error("FULL ERROR:", err);

  if (err instanceof ScalekitServerException) {
    console.log("Status:", err.httpStatus);
    console.log("Message:", err.message);
  }

  return NextResponse.json(
    {
      error: String(err),
    },
    { status: 500 }
  );
} 

}
