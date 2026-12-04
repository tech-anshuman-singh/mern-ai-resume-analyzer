import { useState } from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import Header from "./components/Header";
import ResumeUploader from "./components/ResumeUploader";
import LoadingState from "./components/LoadingState";
import AnalysisResults from "./components/AnalysisResults";
import { uploadResumePdf, analyzeUploadedResume } from "./services/api";

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");
  const [loadingStage, setLoadingStage] = useState(""); // "" | "uploading" | "analyzing"
  const [analysisResult, setAnalysisResult] = useState(null);

  const isAnalyzing = Boolean(loadingStage);

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setApiError("");
    setAnalysisResult(null);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setValidationError("");
    setApiError("");
    setAnalysisResult(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isAnalyzing) return;

    setApiError("");
    setAnalysisResult(null);

    try {
      // Step 1: Upload PDF & extract text via POST /api/resume/upload
      setLoadingStage("uploading");
      const uploadResponse = await uploadResumePdf(selectedFile);
      const resumeId = uploadResponse?.data?.resumeId;

      if (!resumeId) {
        throw new Error("Upload succeeded, but no resumeId was returned by the server.");
      }

      // Step 2: Analyze extracted text via POST /api/analyze
      setLoadingStage("analyzing");
      const analyzeResponse = await analyzeUploadedResume(resumeId);
      setAnalysisResult(analyzeResponse?.data || null);
    } catch (error) {
      const serverMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong while analyzing your resume.";
      setApiError(serverMessage);
    } finally {
      setLoadingStage("");
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Subtle top decorative gradient glow on clean white background */}
      <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-purple-50/70 via-blue-50/40 to-white" />

      <Header />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Hero Intro */}
        <section className="text-center">
          <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1 text-xs font-semibold text-purple-700">
            Smart Career Feedback Dashboard
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Optimize Your Resume with{" "}
            <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
              Google Gemini AI
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500 sm:text-base">
            Upload your PDF resume to get an instant overall score, ATS compatibility rating,
            extracted skills, strengths, weaknesses, and actionable suggestions.
          </p>
        </section>

        {/* Upload Section */}
        <ResumeUploader
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          onClearFile={handleClearFile}
          onAnalyze={handleAnalyze}
          isAnalyzing={isAnalyzing}
          validationError={validationError}
          onValidationError={setValidationError}
        />

        {/* API Error Alert */}
        {apiError && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <span>{apiError}</span>
            </div>
            <button
              type="button"
              onClick={handleAnalyze}
              className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Try Again
            </button>
          </div>
        )}

        {/* Loading Animation */}
        {isAnalyzing && <LoadingState stage={loadingStage} />}

        {/* Results Dashboard */}
        {!isAnalyzing && analysisResult && <AnalysisResults result={analysisResult} />}
      </main>
    </div>
  );
}

