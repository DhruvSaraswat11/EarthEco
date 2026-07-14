import { NextRequest, NextResponse } from "next/server";
import { getScalekit } from "@/lib/scalekit";
import { ScalekitServerException } from "@scalekit-sdk/node";

export async function POST(request: NextRequest) {
  try {
    const { authRequestId } = await request.json();
    if (!authRequestId) {
      return NextResponse.json({ error: "Missing request details. Please start over." }, { status: 400 });
    }

    const resendResponse = await getScalekit().passwordless.resendPasswordlessEmail(authRequestId);

    return NextResponse.json({
      authRequestId: resendResponse.authRequestId,
      expiresIn: resendResponse.expiresIn,
    });
  } catch (err) {
    if (err instanceof ScalekitServerException && err.httpStatus === 429) {
      return NextResponse.json({ error: "Please wait a little longer before requesting another code." }, { status: 429 });
    }
    console.error("passwordless resend error:", err);
    return NextResponse.json({ error: "Could not resend the code. Please try again." }, { status: 500 });
  }
}
