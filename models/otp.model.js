import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    otp: {
      type: String,
      required: true,
    },
    createdBy: {
      type: mongoose.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    otpType: {
      type: String,
      enum: ["email_verification", "password_recovery"],
      default: "email_verification",
    },
    maxAttempts: {
      type: Number,
      max: 3,
      default: 0,
    },
  },
  { timestamps: true },
);

export const OTP = mongoose.model("OTP", otpSchema);
