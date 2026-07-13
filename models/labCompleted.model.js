import mongoose from "mongoose";

const labCompletedSchema = new mongoose.Schema(
  {
    lab: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lab",
      required: true,
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

labCompletedSchema.index({ lab: 1, completedBy: 1 }, { unique: true });

export const LabCompleted = mongoose.model("LabCompleted", labCompletedSchema);
