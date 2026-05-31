import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    teamMembers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    startDate: Date,
    plannedEndDate: Date,
    actualEndDate: Date,
    methodology: { type: String, enum: ["Agile", "Waterfall", "Hybrid"], default: "Hybrid" },
    status: { type: String, enum: ["Active", "Completed", "On Hold", "Cancelled"], default: "Active" },
    healthStatus: { type: String, enum: ["Green", "Amber", "Red", "Not Analyzed"], default: "Not Analyzed" },
    healthScore: { type: Number, default: null },
    budget: { type: Number, default: 0 },
    actualCost: { type: Number, default: 0 }
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

export const Project = mongoose.model("Project", projectSchema);
