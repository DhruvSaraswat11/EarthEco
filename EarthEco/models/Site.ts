import mongoose, { Schema, models, model } from "mongoose";

export interface ISite {
  _id: mongoose.Types.ObjectId;
  name: string;
  address: string;
  lat: number;
  lng: number;
  hours: string;
}

const SiteSchema = new Schema<ISite>({
  name: { type: String, required: true },
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  hours: { type: String, required: true },
});

export default models.Site || model<ISite>("Site", SiteSchema);
