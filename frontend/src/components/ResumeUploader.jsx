import { useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  X,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function formatFileSize(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeUploader({
  selectedFile,
  onFileSelect,
  onClearFile,
  onAnalyze,
  isAnalyzing,
  validationError,
  onValidationError,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSelectFile = (file) => {
    if (!file) return;

    const isPdfMime = file.type === "application/pdf";
    const isPdfExt = file.name.toLowerCase().endsWith(".pdf");

    if (!isPdfMime && !isPdfExt) {
      onValidationError("Invalid file format. Please upload a PDF (.pdf) file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onValidationError("File size exceeds 5 MB. Please upload a smaller PDF file.");
      return;
    }

    onValidationError("");
    onFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAnalyzing) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isAnalyzing) return;

    const droppedFile = e.dataTransfer.files?.[0];
    validateAndSelectFile(droppedFile);
  };

  const handleFileChange = (e) => {
    const pickedFile = e.target.files?.[0];
    validateAndSelectFile(pickedFile);
    e.target.value = "";
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
            Upload Your Resume
          </h2>
          <p className="text-sm text-slate-500">
            Drag and drop your PDF resume below to receive a comprehensive AI evaluation.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          PDF only • Max 5 MB
        </span>
      </div>

      {/* Drag and Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !isAnalyzing && inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isAnalyzing) {
            inputRef.current?.click();
          }
        }}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 ${
          isDragging
            ? "border-purple-500 bg-gradient-to-br from-purple-50 to-blue-50 scale-[1.01]"
            : selectedFile
            ? "border-indigo-300 bg-gradient-to-br from-purple-50/40 to-blue-50/40"
            : "border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-gradient-to-br hover:from-purple-50/40 hover:to-blue-50/40"
        } ${isAnalyzing ? "pointer-events-none opacity-70" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          className="hidden"
          disabled={isAnalyzing}
        />

        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg shadow-indigo-500/20 transition-transform duration-200 group-hover:scale-105">
          <UploadCloud className="h-7 w-7" />
        </div>

        <p className="text-base font-semibold text-slate-800">
          {isDragging ? "Drop your PDF resume here" : "Drag & drop your PDF resume here"}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          or{" "}
          <span className="font-semibold text-indigo-600 underline decoration-indigo-300 underline-offset-2">
            browse from your computer
          </span>
        </p>
      </div>

      {/* Validation Error Alert */}
      {validationError && (
        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Selected File Info + Analyze Button */}
      {selectedFile && (
        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-indigo-100 bg-gradient-to-r from-purple-50/70 via-white to-blue-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {selectedFile.name}
                </p>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              </div>
              <p className="text-xs text-slate-500">
                PDF Document • {formatFileSize(selectedFile.size)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <button
              type="button"
              onClick={onClearFile}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="h-4 w-4" />
              Remove
            </button>

            <button
              type="button"
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:from-purple-700 hover:via-indigo-700 hover:to-blue-700 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {isAnalyzing ? "Analyzing..." : "Analyze Resume"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

