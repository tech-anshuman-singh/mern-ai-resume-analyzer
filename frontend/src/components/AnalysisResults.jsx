import {
  Award,
  ShieldCheck,
  FileText,
  Code2,
  Users,
  ThumbsUp,
  AlertTriangle,
  SearchX,
  Lightbulb,
  Database,
} from "lucide-react";
import ScoreCard from "./ScoreCard";

function SkillBadgeList({ items, emptyText, variant = "purple" }) {
  if (!items || items.length === 0) {
    return <p className="text-sm text-slate-400">{emptyText}</p>;
  }

  const badgeClasses =
    variant === "purple"
      ? "border-purple-200 bg-purple-50/80 text-purple-700"
      : variant === "blue"
      ? "border-blue-200 bg-blue-50/80 text-blue-700"
      : "border-indigo-200 bg-indigo-50/80 text-indigo-700";

  return (
    <div className="flex flex-wrap gap-2">
      {items.map((skill, idx) => (
        <span
          key={`${skill}-${idx}`}
          className={`inline-flex items-center rounded-lg border px-3 py-1 text-xs font-medium ${badgeClasses}`}
        >
          {skill}
        </span>
      ))}
    </div>
  );
}

function BulletCard({ title, items, icon: Icon, accentColor, emptyText }) {
  const accentStyles = {
    emerald: {
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
      dot: "bg-emerald-500",
    },
    amber: {
      iconBg: "bg-amber-50 text-amber-600 border-amber-100",
      dot: "bg-amber-500",
    },
  };

  const styles = accentStyles[accentColor] || accentStyles.emerald;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${styles.iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </div>

      {!items || items.length === 0 ? (
        <p className="text-sm text-slate-400">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((point, idx) => (
            <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-600">
              <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${styles.dot}`} />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AnalysisResults({ result }) {
  if (!result || !result.analysis) return null;

  const { fileName, pageCount, savedToDatabase, analysis } = result;

  return (
    <div className="space-y-6">
      {/* Results Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 p-6 text-white shadow-md sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-purple-100">
            AI Analysis Report
          </p>
          <h2 className="mt-1 text-xl font-bold sm:text-2xl">{fileName}</h2>
          <p className="mt-1 text-sm text-indigo-100">
            {pageCount ? `${pageCount} page${pageCount > 1 ? "s" : ""} analyzed` : "Resume analyzed"}
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-sm">
          <Database className="h-4 w-4" />
          <span>
            {savedToDatabase ? "Saved to MongoDB Atlas" : "Session Analysis"}
          </span>
        </div>
      </div>

      {/* Scores Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <ScoreCard
          title="Overall Resume Score"
          score={analysis.overallScore}
          subtitle="Clarity, structure, impact & completeness"
          icon={Award}
        />
        <ScoreCard
          title="ATS Score"
          score={analysis.atsScore}
          subtitle="Keyword match & Applicant Tracking System readiness"
          icon={ShieldCheck}
        />
      </div>

      {/* Professional Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-50 to-blue-50 text-indigo-600 border border-indigo-100">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">Professional Summary</h3>
            <p className="text-xs text-slate-400">AI executive overview of your profile</p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-slate-600">
          {analysis.professionalSummary}
        </p>
      </div>

      {/* Technical & Soft Skills */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Technical Skills</h3>
              <p className="text-xs text-slate-400">
                {analysis.technicalSkills?.length || 0} skills detected
              </p>
            </div>
          </div>
          <SkillBadgeList
            items={analysis.technicalSkills}
            emptyText="No technical skills explicitly detected."
            variant="purple"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Soft Skills</h3>
              <p className="text-xs text-slate-400">
                {analysis.softSkills?.length || 0} interpersonal traits detected
              </p>
            </div>
          </div>
          <SkillBadgeList
            items={analysis.softSkills}
            emptyText="No soft skills explicitly highlighted."
            variant="blue"
          />
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BulletCard
          title="Resume Strengths"
          items={analysis.strengths}
          icon={ThumbsUp}
          accentColor="emerald"
          emptyText="No strengths listed."
        />
        <BulletCard
          title="Resume Weaknesses"
          items={analysis.weaknesses}
          icon={AlertTriangle}
          accentColor="amber"
          emptyText="No major weaknesses detected."
        />
      </div>

      {/* Missing Skills */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
            <SearchX className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">Missing Skills</h3>
            <p className="text-xs text-slate-400">
              Recommended skills to strengthen role alignment and ATS visibility
            </p>
          </div>
        </div>
        <SkillBadgeList
          items={analysis.missingSkills}
          emptyText="No critical missing skills identified."
          variant="indigo"
        />
      </div>

      {/* Improvement Suggestions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-sm">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Improvement Suggestions
            </h3>
            <p className="text-xs text-slate-400">
              Actionable steps to boost your resume and ATS score
            </p>
          </div>
        </div>

        {!analysis.improvementSuggestions || analysis.improvementSuggestions.length === 0 ? (
          <p className="text-sm text-slate-400">No additional suggestions.</p>
        ) : (
          <ol className="space-y-3">
            {analysis.improvementSuggestions.map((suggestion, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

