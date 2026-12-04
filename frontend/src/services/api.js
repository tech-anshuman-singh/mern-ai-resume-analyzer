import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

/**
 * Uploads a PDF resume to POST /api/resume/upload.
 * @param {File} file
 * @param {(percent: number) => void} [onUploadProgress]
 */
export async function uploadResumePdf(file, onUploadProgress) {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await apiClient.post("/resume/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: (progressEvent) => {
      if (onUploadProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onUploadProgress(percent);
      }
    },
  });

  return response.data;
}

/**
 * Triggers Gemini AI resume analysis via POST /api/analyze.
 * @param {string} resumeId
 */
export async function analyzeUploadedResume(resumeId) {
  const response = await apiClient.post("/analyze", { resumeId });
  return response.data;
}

/**
 * Checks backend health and configuration status.
 */
export async function checkBackendHealth() {
  const response = await apiClient.get("/health");
  return response.data;
}

