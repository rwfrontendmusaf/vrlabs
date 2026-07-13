import mongoose from "mongoose";

const labSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    customLabId: {
      type: String,
      required: true,
      unique: true,
    },
    image: {
      labImageUrl: {
        type: String,
        default: "",
      },
      labImagePublicId: {
        type: String,
        default: "",
      },
    },
    grade: {
      type: String,
      required: true,
      enum: ["A", "B", "C"],
      default: "A",
    },
  },
  { timestamps: true },
);

export const Lab = mongoose.model("Lab", labSchema);
