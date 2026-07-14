import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Submission, { CATEGORY_IMPACT } from "@/models/Submission";
import { getUserIdFromRequest } from "@/lib/auth";
import { publicUser } from "@/lib/serialize";
import { notifyWorker } from "@/lib/notifyWorker";

export async function GET(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

  await connectDB();
  const submissions = await Submission.find({ userId }).sort({ createdAt: -1 }).limit(50);
  return NextResponse.json({ submissions });
}

const MAX_PHOTO_BYTES = 4 * 1024 * 1024; // 4MB per photo, keep MongoDB docs sane

export async function POST(request: NextRequest) {
  const userId = getUserIdFromRequest(request);
  if (!userId) return NextResponse.json({ error: "Not logged in." }, { status: 401 });

  try {
    const contentType = request.headers.get("content-type") || "";
    let type = "pickup";
    let brand: string | undefined;
    let model: string | undefined;
    let category: string | undefined;
    let description: string | undefined;
    let location: string | undefined;
    let siteId: string | undefined;
    let siteName: string | undefined;
    let scheduledDate: string | undefined;
    let photos: string[] = [];

    if (contentType.includes("multipart/form-data")) {
      // SubmitPage sends FormData (with photo files)
      const formData = await request.formData();

      type = (formData.get("type") as string) || "pickup";
      brand = (formData.get("brand") as string) || undefined;
      model = (formData.get("model") as string) || undefined;
      category = (formData.get("category") as string) || undefined;
      description = (formData.get("description") as string) || undefined;
      location = (formData.get("location") as string) || undefined;
      siteId = (formData.get("siteId") as string) || undefined;
      siteName = (formData.get("siteName") as string) || undefined;
      scheduledDate = (formData.get("scheduledDate") as string) || undefined;

      const files = formData.getAll("photos") as File[];
      for (const file of files) {
        if (!(file instanceof File) || file.size === 0) continue;
        if (file.size > MAX_PHOTO_BYTES) {
          return NextResponse.json(
            { error: `Photo "${file.name}" is too large (max 4MB).` },
            { status: 400 }
          );
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        const base64 = buffer.toString("base64");
        photos.push(`data:${file.type};base64,${base64}`);
      }
    } else {
      // LocatorPage sends plain JSON (no photos)
      const body = await request.json();
      ({
        type = "pickup",
        brand,
        model,
        category,
        description,
        location,
        siteId,
        siteName,
        scheduledDate,
      } = body);
    }

    if (!category) {
      return NextResponse.json({ error: "Device category is required." }, { status: 400 });
    }

    await connectDB();

    const impact = CATEGORY_IMPACT[category] ?? { weightKg: 1, co2Kg: 3, xp: 15 };

    const submission = await Submission.create({
      userId,
      type,
      brand,
      model,
      category,
      description,
      location,
      siteId,
      siteName,
      scheduledDate,
      photos,
      photosCount: photos.length,
      weightKg: impact.weightKg,
      co2Kg: impact.co2Kg,
      xp: impact.xp,
      status: type === "dropoff" ? "scheduled" : "pending",
    });

    const user = await User.findByIdAndUpdate(
      userId,
      {
        $inc: {
          kgRecycled: impact.weightKg,
          co2Saved: impact.co2Kg,
          devicesCount: 1,
          xp: impact.xp,
        },
      },
      { new: true }
    );

    // Fire-and-forget: don't let a flaky SMS provider fail the submission itself.
    notifyWorker({ brand, model, category, location, siteName, type }).catch((err) =>
      console.error("notifyWorker threw:", err)
    );

    return NextResponse.json({ submission, user: user ? publicUser(user) : null }, { status: 201 });
  } catch (err) {
    console.error("create submission error:", err);
    return NextResponse.json({ error: "Something went wrong saving your submission." }, { status: 500 });
  }
}