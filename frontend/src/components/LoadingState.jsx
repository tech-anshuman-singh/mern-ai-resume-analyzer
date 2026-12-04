import { Loader2, FileSearch, BrainCircuit, CheckCircle2 } from "lucide-react";

const steps = [
  { id: "uploading", label: "Uploading PDF & extracting text", icon: FileSearch },
  { id: "analyzing", label: "Running Gemini AI resume analysis", icon: BrainCircuit },
];

export default function LoadingState({ stage }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-100 bg-white p-8 shadow-sm">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-slate-100">
        <div className="h-full w-1/2 animate-shimmer bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600" />
      </div>

      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-lg shadow-indigo-500/25">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>

        <h3 className="text-lg font-semibold text-slate-900">
          Analyzing Your Resume with AI...
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Evaluating ATS compatibility, technical skills, strengths, and tailored recommendations.
        </p>

        <div className="mt-6 w-full space-y-3 text-left">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = stage === "analyzing" && index === 0;
            const isActive =
              (stage === "uploading" && index === 0) ||
              (stage === "analyzing" && index === 1);

            return (
              <div
                key={step.id}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 transition ${
                  isCompleted
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-800"
                    : isActive
                    ? "border-indigo-200 bg-gradient-to-r from-purple-50 to-blue-50 text-indigo-900"
                    : "border-slate-200 bg-slate-50 text-slate-400"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="text-sm font-medium">{step.label}</span>
                </div>
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : isActive ? (
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

