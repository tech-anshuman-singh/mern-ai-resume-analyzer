import mongoose from "mongoose";

const analysisDetailsSchema = new mongoose.Schema(
  {
    overallScore: { type: Number, min: 0, max: 100, required: true },
    atsScore: { type: Number, min: 0, max: 100, required: true },
    technicalSkills: { type: [String], default: [] },
    softSkills: { type: [String], default: [] },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    improvementSuggestions: { type: [String], default: [] },
    professionalSummary: { type: String, default: "" },
  },
  { _id: false }
);

const resumeAnalysisSchema = new mongoose.Schema(
  {
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      default: "application/pdf",
    },
    pageCount: {
      type: Number,
      default: 1,
    },
    extractedText: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["uploaded", "analyzed", "failed"],
      default: "uploaded",
    },
    analysis: {
      type: analysisDetailsSchema,
      default: null,
    },
    analyzedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const ResumeAnalysis = mongoose.model("ResumeAnalysis", resumeAnalysisSchema);

export default ResumeAnalysis;

