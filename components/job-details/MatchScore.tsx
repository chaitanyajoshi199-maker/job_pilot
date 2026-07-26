import { Sparkles, Check, X } from "lucide-react";

type MatchScoreProps = {
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

export function MatchScore({
  matchReason,
  matchedSkills,
  missingSkills,
}: MatchScoreProps) {
  return (
    <div className="flex flex-col gap-6 w-full">
      {/* AI Match Reasoning Card */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-4">
        <div className="flex items-center gap-2 text-text-slate-medium">
          <div className="w-8 h-8 rounded-full bg-success-lightest flex items-center justify-center shrink-0 border border-success-light/20">
            <Sparkles className="h-4 w-4 text-success" />
          </div>
          <span className="text-xs font-semibold tracking-wider uppercase">
            AI Match Reasoning
          </span>
        </div>
        <p className="text-sm font-medium text-text-primary leading-relaxed">
          {matchReason || "No match reasoning available."}
        </p>
      </div>

      {/* Required Skills vs Your Profile Card */}
      <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6">
        <div>
          <h3 className="text-xs font-bold text-text-slate-medium tracking-wider uppercase">
            Required Skills vs Your Profile
          </h3>
        </div>

        {/* You Have Section */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-text-secondary">You have</span>
          {matchedSkills && matchedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {matchedSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 bg-success-lightest text-success-foreground border border-success-light/35 px-3 py-1 rounded-full text-xs font-semibold transition-all hover:scale-[1.01]"
                >
                  <Check className="h-3 w-3 text-success shrink-0" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-xs text-text-muted italic">None matching.</span>
          )}
        </div>

        {/* Gap Skills Section */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-text-secondary">Gap skills</span>
          {missingSkills && missingSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {missingSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 bg-accent-muted text-accent border border-accent/10 px-3 py-1 rounded-full text-xs font-semibold transition-all hover:scale-[1.01]"
                >
                  <X className="h-3 w-3 text-accent shrink-0" />
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-xs text-text-muted italic">No gaps identified.</span>
          )}
        </div>
      </div>
    </div>
  );
}
