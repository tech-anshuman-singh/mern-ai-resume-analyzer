import { Sparkles, FileCheck2 } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-500/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              AI Resume{" "}
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Analyzer
              </span>
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              Instant ATS scoring, skill extraction & Gemini AI feedback
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-indigo-100 bg-gradient-to-r from-purple-50 to-blue-50 px-3.5 py-1.5 text-xs font-medium text-indigo-700 sm:flex">
          <FileCheck2 className="h-4 w-4 text-purple-600" />
          <span>PDF up to 5 MB • Powered by Gemini AI</span>
        </div>
      </div>
    </header>
  );
}

