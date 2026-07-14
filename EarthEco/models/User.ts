import mongoose, { Schema, models, model } from "mongoose";

export interface IUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  kgRecycled: number;
  co2Saved: number;
  devicesCount: number;
  xp: number;
  isDemo: boolean;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  // Identity and credential verification (magic link / OTP) live in Scalekit --
  // this model only stores the app-specific profile, keyed by email.
  kgRecycled: { type: Number, default: 0 },
  co2Saved: { type: Number, default: 0 },
  devicesCount: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  isDemo: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Level: every 500 XP is a new level, starting at level 1.
export function levelForXp(xp: number) {
  const level = Math.floor(xp / 500) + 1;
  const xpIntoLevel = xp % 500;
  return { level, xpIntoLevel, xpForNextLevel: 500 };
}

export default models.User || model<IUser>("User", UserSchema);
