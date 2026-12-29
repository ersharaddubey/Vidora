import mongoose, { Schema } from "mongoose";

const userPreferenceSchema = new Schema(
  {
    anonymousInstallId: { type: String, required: true, unique: true, maxlength: 80 },
    preferredQuality: {
      type: String,
      enum: ["source", "2160p", "1440p", "1080p", "720p", "480p"],
      default: "source",
    },
    wifiOnly: { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false },
);

export const UserPreference =
  mongoose.models.UserPreference ??
  mongoose.model("UserPreference", userPreferenceSchema);
