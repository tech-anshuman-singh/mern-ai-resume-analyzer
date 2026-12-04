import { GoogleGenAI, Type } from "@google/genai";

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    overallScore: {
      type: Type.INTEGER,
      description: "Overall resume quality score from 0 to 100.",
    },
    atsScore: {
      type: Type.INTEGER,
      description: "Applicant Tracking System (ATS) compatibility score from 0 to 100.",
    },
    technicalSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of technical skills, tools, frameworks, and languages found in the resume.",
    },
    softSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of interpersonal, leadership, communication, and soft skills identified or demonstrated.",
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Key strengths of the resume (3 to 6 concise points).",
    },
    weaknesses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Key weaknesses or gaps in the resume (3 to 6 concise points).",
    },
    missingSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Recommended relevant skills missing from the resume based on the candidate's target domain.",
    },
    improvementSuggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Actionable, specific improvement suggestions for the resume (4 to 7 concise points).",
    },
    professionalSummary: {
      type: Type.STRING,
      description: "A concise 3-4 sentence professional evaluation summary of the candidate and resume.",
    },
  },
  required: [
    "overallScore",
    "atsScore",
    "technicalSkills",
    "softSkills",
    "strengths",
    "weaknesses",
    "missingSkills",
    "improvementSuggestions",
    "professionalSummary",
  ],
};

function clampScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function normalizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : String(item || "").trim()))
    .filter(Boolean);
}

/**
 * Analyzes extracted resume text using Google Gemini API and returns structured feedback.
 * @param {string} resumeText
 */
export async function analyzeResumeWithGemini(resumeText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_google_gemini_api_key_here") {
    const err = new Error(
      "GEMINI_API_KEY is not configured in backend/.env. Add your Google Gemini API key and restart the backend server."
    );
    err.statusCode = 500;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS) || 60000;

  // Trim overly long resumes safely while keeping full useful context
  const truncatedText = resumeText.slice(0, 25000);

  const prompt = `You are an expert technical recruiter, career coach, and ATS (Applicant Tracking System) specialist.
Analyze the following resume carefully and provide an objective, constructive evaluation.

Scoring guidance:
- overallScore (0-100): Evaluate clarity, impact, quantified achievements, structure, relevance, and completeness.
- atsScore (0-100): Evaluate keyword density, standard section headings, clear formatting compatibility, and measurable role alignment.

Be specific, honest, and practical. Return only valid JSON matching the required schema.

RESUME TEXT:
"""
${truncatedText}
"""`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
        temperature: 0.3,
        abortSignal: AbortSignal.timeout(timeoutMs),
      },
    });

    const rawText = response.text;
    if (!rawText) {
      throw new Error("Empty response received from Gemini API.");
    }

    const cleanedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const parsed = JSON.parse(cleanedJson);

    return {
      overallScore: clampScore(parsed.overallScore),
      atsScore: clampScore(parsed.atsScore),
      technicalSkills: normalizeStringArray(parsed.technicalSkills),
      softSkills: normalizeStringArray(parsed.softSkills),
      strengths: normalizeStringArray(parsed.strengths),
      weaknesses: normalizeStringArray(parsed.weaknesses),
      missingSkills: normalizeStringArray(parsed.missingSkills),
      improvementSuggestions: normalizeStringArray(parsed.improvementSuggestions),
      professionalSummary:
        typeof parsed.professionalSummary === "string" && parsed.professionalSummary.trim()
          ? parsed.professionalSummary.trim()
          : "Analysis completed. Review the detailed sections above for specific strengths and improvements.",
    };
  } catch (error) {
    console.error("[Gemini] Analysis failed:", error);
    let message = `Gemini AI analysis failed: ${error.message || "Unknown error"}`;

    if (
      error.name === "TimeoutError" ||
      error.message?.includes("timeout") ||
      error.message?.includes("aborted")
    ) {
      message = "Gemini AI analysis timed out. Please try again.";
    } else if (
      error.message?.includes("API_KEY_INVALID") ||
      error.status === 400 ||
      error.status === 401 ||
      error.status === 403
    ) {
      message = "Invalid or unauthorized Google Gemini API key. Please verify GEMINI_API_KEY in backend/.env.";
    } else if (error.status === 404) {
      message = `Gemini model "${model}" was not found or is not available. Please verify GEMINI_MODEL in backend/.env.`;
    } else if (error.status === 429) {
      message = "Gemini API quota or rate limit exceeded. Please wait and try again.";
    }

    const err = new Error(message);
    err.statusCode = error.statusCode || 502;
    throw err;
  }
}

