import mongoose from "mongoose";

const objectId = { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true };
const userId = { type: mongoose.Schema.Types.ObjectId, ref: "User" };

export const Milestone = mongoose.model("Milestone", new mongoose.Schema({
  projectId: objectId,
  title: { type: String, required: true },
  description: String,
  plannedDate: Date,
  actualDate: Date,
  status: { type: String, default: "Not Started" },
  progress: { type: Number, default: 0 },
  slippageDays: { type: Number, default: 0 }
}, { timestamps: true }));

export const Sprint = mongoose.model("Sprint", new mongoose.Schema({
  projectId: objectId,
  name: { type: String, required: true },
  startDate: Date,
  endDate: Date,
  plannedStoryPoints: Number,
  completedStoryPoints: Number,
  velocity: Number,
  spillover: Number,
  blockers: [String]
}, { timestamps: true }));

export const Risk = mongoose.model("Risk", new mongoose.Schema({
  projectId: objectId,
  title: { type: String, required: true },
  description: String,
  category: String,
  probability: { type: Number, default: 1 },
  impact: { type: Number, default: 1 },
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, default: "Open" },
  mitigationPlan: String,
  owner: userId
}, { timestamps: true }));

export const Issue = mongoose.model("Issue", new mongoose.Schema({
  projectId: objectId,
  title: { type: String, required: true },
  description: String,
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, default: "Open" },
  owner: userId,
  dueDate: Date
}, { timestamps: true }));

export const Dependency = mongoose.model("Dependency", new mongoose.Schema({
  projectId: objectId,
  title: { type: String, required: true },
  externalTeam: String,
  dueDate: Date,
  status: { type: String, default: "Open" },
  delayReason: String
}, { timestamps: true }));

export const Defect = mongoose.model("Defect", new mongoose.Schema({
  projectId: objectId,
  title: { type: String, required: true },
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, default: "Open" },
  module: String,
  detectedDate: Date,
  resolvedDate: Date
}, { timestamps: true }));

export const StatusReport = mongoose.model("StatusReport", new mongoose.Schema({
  projectId: objectId,
  title: { type: String, required: true },
  reportText: String,
  uploadedFile: String,
  aiSummary: String,
  extractedRisks: [String],
  extractedBlockers: [String],
  sentiment: String,
  createdBy: userId
}, { timestamps: { createdAt: true, updatedAt: true } }));

export const HealthAnalysis = mongoose.model("HealthAnalysis", new mongoose.Schema({
  projectId: objectId,
  overallScore: Number,
  overallStatus: { type: String, enum: ["Green", "Amber", "Red"] },
  scheduleScore: Number,
  scopeScore: Number,
  costScore: Number,
  qualityScore: Number,
  resourceScore: Number,
  dependencyScore: Number,
  stakeholderScore: Number,
  reasons: [String],
  recommendations: [String],
  risksDetected: [String],
  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true }));

export const Alert = mongoose.model("Alert", new mongoose.Schema({
  projectId: objectId,
  type: String,
  title: { type: String, required: true },
  message: String,
  severity: { type: String, enum: ["info", "warning", "critical"], default: "info" },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
}));

export const HistoricalProject = mongoose.model("HistoricalProject", new mongoose.Schema({
  name: String,
  domain: String,
  methodology: String,
  finalOutcome: String,
  delayDays: Number,
  budgetVariance: Number,
  qualityOutcome: String,
  summary: String,
  lessonsLearned: [String],
  vectorReference: String
}, { timestamps: true }));

export const UploadedFile = mongoose.model("UploadedFile", new mongoose.Schema({
  projectId: objectId,
  originalName: String,
  filename: String,
  path: String,
  mimeType: String,
  size: Number,
  uploadedBy: userId
}, { timestamps: true }));
