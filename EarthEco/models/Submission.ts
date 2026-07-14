import mongoose, { Schema, models, model } from "mongoose";

export type SubmissionType = "pickup" | "dropoff";
export type SubmissionStatus = "pending" | "scheduled" | "recycled";

export interface ISubmission {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: SubmissionType;
  brand?: string;
  model?: string;
  category: string;
  description?: string;
  location?: string;
  siteId?: string;
  siteName?: string;
  scheduledDate?: string;
  photosCount: number;
  photos: string[];        // base64 data URLs
  weightKg: number;
  co2Kg: number;
  xp: number;
  status: SubmissionStatus;
  createdAt: Date;
}

const SubmissionSchema = new Schema<ISubmission>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  type: { type: String, enum: ["pickup", "dropoff"], required: true },
  brand: String,
  model: String,
  category: { type: String, required: true },
  description: String,
  location: String,
  siteId: String,
  siteName: String,
  scheduledDate: String,
  photosCount: { type: Number, default: 0 },
  photos: { type: [String], default: [] },
  weightKg: { type: Number, default: 0 },
  co2Kg: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  status: { type: String, enum: ["pending", "scheduled", "recycled"], default: "pending" },
  createdAt: { type: Date, default: Date.now },
});

// Rough per-category impact estimates, mirroring the numbers the original
// frontend mockup displayed as static placeholders.
export const CATEGORY_IMPACT: Record<string, { weightKg: number; co2Kg: number; xp: number }> = {
  "Phone / Tablet": { weightKg: 0.4, co2Kg: 1.1, xp: 20 },
  "Laptop / Desktop": { weightKg: 2.5, co2Kg: 12.6, xp: 60 },
  Battery: { weightKg: 0.1, co2Kg: 0.5, xp: 10 },
  "Monitor / TV": { weightKg: 5.4, co2Kg: 19.2, xp: 45 },
  "Small appliance": { weightKg: 3.2, co2Kg: 10.4, xp: 35 },
};

export default models.Submission || model<ISubmission>("Submission", SubmissionSchema);