export default function ScoreCard({ title, score, subtitle, icon: Icon }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));

  const getScoreBadge = (value) => {
    if (value >= 80) {
      return {
        label: "Excellent",
        classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    }
    if (value >= 60) {
      return {
        label: "Good",
        classes: "bg-blue-50 text-blue-700 border-blue-200",
      };
    }
    return {
      label: "Needs Work",
      classes: "bg-amber-50 text-amber-700 border-amber-200",
    };
  };

  const badge = getScoreBadge(safeScore);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-sm">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              {title}
            </h3>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>

        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
        >
          {badge.label}
        </span>
      </div>

      <div className="mt-5 flex items-baseline gap-1.5">
        <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-4xl font-extrabold text-transparent">
          {safeScore}
        </span>
        <span className="text-sm font-medium text-slate-400">/ 100</span>
      </div>

      {/* Progress Bar */}
      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 transition-all duration-700 ease-out"
          style={{ width: `${safeScore}%` }}
          role="progressbar"
          aria-valuenow={safeScore}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
    </div>
  );
}

