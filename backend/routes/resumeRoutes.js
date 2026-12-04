import express from "express";
import { uploadResume, analyzeResume } from "../controllers/resumeController.js";
import { handlePdfUpload, handleOptionalPdfUpload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// POST /api/resume/upload -> Upload PDF (max 5 MB) & extract text
router.post("/resume/upload", handlePdfUpload, uploadResume);

// POST /api/analyze -> Analyze uploaded resume (via resumeId, resumeText, or PDF) using Gemini AI
router.post("/analyze", handleOptionalPdfUpload, analyzeResume);

export default router;

