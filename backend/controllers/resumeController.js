import crypto from "crypto";
import mongoose from "mongoose";
import ResumeAnalysis from "../models/ResumeAnalysis.js";
import { isDbConnected } from "../config/db.js";
import { extractTextFromPdf } from "../services/pdfService.js";
import { analyzeResumeWithGemini } from "../services/geminiService.js";

// Fallback in-memory store used only when MongoDB Atlas is not connected
const inMemoryStore = new Map();

async function saveUploadedResume({ fileName, fileSize, mimeType, pageCount, extractedText }) {
  if (isDbConnected()) {
    const doc = await ResumeAnalysis.create({
      fileName,
      fileSize,
      mimeType,
      pageCount,
      extractedText,
      status: "uploaded",
    });
    return {
      id: doc._id.toString(),
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      pageCount: doc.pageCount,
      extractedText: doc.extractedText,
      savedToDatabase: true,
    };
  }

  const id = crypto.randomUUID();
  const record = {
    id,
    fileName,
    fileSize,
    mimeType,
    pageCount,
    extractedText,
    status: "uploaded",
    analysis: null,
    analyzedAt: null,
    savedToDatabase: false,
  };
  inMemoryStore.set(id, record);
  return record;
}

async function findResumeById(resumeId) {
  if (isDbConnected() && mongoose.Types.ObjectId.isValid(resumeId)) {
    const doc = await ResumeAnalysis.findById(resumeId);
    if (doc) {
      return {
        id: doc._id.toString(),
        fileName: doc.fileName,
        fileSize: doc.fileSize,
        pageCount: doc.pageCount,
        extractedText: doc.extractedText,
        savedToDatabase: true,
        doc,
      };
    }
  }

  if (inMemoryStore.has(resumeId)) {
    return inMemoryStore.get(resumeId);
  }

  return null;
}

async function saveAnalysisResult(record, analysis) {
  const analyzedAt = new Date();

  if (isDbConnected() && record.doc) {
    record.doc.analysis = analysis;
    record.doc.status = "analyzed";
    record.doc.analyzedAt = analyzedAt;
    await record.doc.save();
    return { analyzedAt, savedToDatabase: true };
  }

  if (isDbConnected()) {
    const doc = await ResumeAnalysis.create({
      fileName: record.fileName,
      fileSize: record.fileSize || Buffer.byteLength(record.extractedText || "", "utf8"),
      mimeType: record.mimeType || "application/pdf",
      pageCount: record.pageCount || 1,
      extractedText: record.extractedText,
      status: "analyzed",
      analysis,
      analyzedAt,
    });
    record.id = doc._id.toString();
    return { analyzedAt, savedToDatabase: true };
  }

  record.analysis = analysis;
  record.status = "analyzed";
  record.analyzedAt = analyzedAt;
  inMemoryStore.set(record.id, record);
  return { analyzedAt, savedToDatabase: false };
}

/**
 * POST /api/resume/upload
 * Uploads a PDF resume (max 5 MB), extracts its text using pdf-parse, and stores the record.
 */
export async function uploadResume(req, res, next) {
  try {
    const file = req.file;
    const { text, pageCount } = await extractTextFromPdf(file.buffer);

    const record = await saveUploadedResume({
      fileName: file.originalname,
      fileSize: file.size,
      mimeType: file.mimetype,
      pageCount,
      extractedText: text,
    });

    return res.status(201).json({
      success: true,
      message: "Resume uploaded and text extracted successfully.",
      data: {
        resumeId: record.id,
        fileName: record.fileName,
        fileSize: record.fileSize,
        pageCount: record.pageCount,
        characterCount: text.length,
        extractedTextPreview: text.slice(0, 300),
        savedToDatabase: record.savedToDatabase,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/analyze
 * Analyzes an uploaded resume using Google Gemini AI.
 * Accepts { resumeId }, { resumeText, fileName }, or a direct multipart PDF upload.
 */
export async function analyzeResume(req, res, next) {
  try {
    let record = null;

    if (req.file) {
      const { text, pageCount } = await extractTextFromPdf(req.file.buffer);
      record = await saveUploadedResume({
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        pageCount,
        extractedText: text,
      });
    } else if (req.body?.resumeId) {
      record = await findResumeById(String(req.body.resumeId));
      if (!record) {
        return res.status(404).json({
          success: false,
          message: "Uploaded resume not found. Please upload the PDF again.",
        });
      }
    } else if (req.body?.resumeText && typeof req.body.resumeText === "string") {
      const text = req.body.resumeText.trim();
      if (text.length < 30) {
        return res.status(400).json({
          success: false,
          message: "Resume text is too short to analyze.",
        });
      }
      record = {
        id: crypto.randomUUID(),
        fileName: req.body.fileName || "pasted-resume.pdf",
        fileSize: Buffer.byteLength(text, "utf8"),
        mimeType: "application/pdf",
        pageCount: 1,
        extractedText: text,
        savedToDatabase: false,
      };
    } else {
      return res.status(400).json({
        success: false,
        message: "Provide a resumeId, resumeText, or upload a PDF file to analyze.",
      });
    }

    const analysis = await analyzeResumeWithGemini(record.extractedText);
    const { analyzedAt, savedToDatabase } = await saveAnalysisResult(record, analysis);

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully.",
      data: {
        resumeId: record.id,
        fileName: record.fileName,
        fileSize: record.fileSize,
        pageCount: record.pageCount,
        savedToDatabase,
        analyzedAt,
        analysis,
      },
    });
  } catch (error) {
    return next(error);
  }
}

