import { FileText } from "lucide-react";

type JobDescriptionProps = {
  aboutRole: string | null;
  responsibilities?: string[] | null;
  requirements?: string[] | null;
  niceToHave?: string[] | null;
  benefits?: string[] | null;
  sourceUrl?: string | null;
};

export function JobDescription({
  aboutRole,
  responsibilities,
  requirements,
  niceToHave,
  benefits,
  sourceUrl,
}: JobDescriptionProps) {
  const isTruncated = aboutRole && (aboutRole.includes("...") || aboutRole.includes("…"));

  const hasDetails = 
    (responsibilities && responsibilities.length > 0) || 
    (requirements && requirements.length > 0) ||
    (niceToHave && niceToHave.length > 0) ||
    (benefits && benefits.length > 0);

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6 w-full">
      {/* Card Header */}
      <div className="flex items-center gap-3 border-b border-border-light pb-4">
        <div className="w-8 h-8 rounded-full bg-surface-tertiary flex items-center justify-center shrink-0 border border-border">
          <FileText className="h-4 w-4 text-text-secondary" />
        </div>
        <h3 className="text-base font-semibold text-text-primary">
          Job Description
        </h3>
      </div>

      {/* Description Content */}
      <div className="flex flex-col gap-5 text-sm text-text-primary leading-relaxed font-medium">
        <div className="flex flex-col">
          <p className="whitespace-pre-line">{aboutRole || "No description provided."}</p>
          {isTruncated && sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-accent hover:text-accent-dark hover:underline transition-colors mt-3 inline-flex items-center gap-1 self-start focus:outline-none"
            >
              Read full description on Adzuna
              <span className="text-[10px] text-text-muted">↗</span>
            </a>
          )}
        </div>

        {hasDetails && (
          <div className="flex flex-col gap-5 mt-2">
            {/* Responsibilities */}
            {responsibilities && responsibilities.length > 0 && (
              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-bold text-text-slate-medium uppercase tracking-wider">
                  Key Responsibilities
                </h4>
                <ul className="list-disc pl-5 flex flex-col gap-1.5 text-text-dark font-normal">
                  {responsibilities.map((item, idx) => (
                    <li key={idx} className="pl-1">{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Requirements */}
            {requirements && requirements.length > 0 && (
              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-bold text-text-slate-medium uppercase tracking-wider">
                  Requirements
                </h4>
                <ul className="list-disc pl-5 flex flex-col gap-1.5 text-text-dark font-normal">
                  {requirements.map((item, idx) => (
                    <li key={idx} className="pl-1">{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Nice to Have */}
            {niceToHave && niceToHave.length > 0 && (
              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-bold text-text-slate-medium uppercase tracking-wider">
                  Nice to Have
                </h4>
                <ul className="list-disc pl-5 flex flex-col gap-1.5 text-text-dark font-normal">
                  {niceToHave.map((item, idx) => (
                    <li key={idx} className="pl-1">{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Benefits */}
            {benefits && benefits.length > 0 && (
              <div className="flex flex-col gap-2">
                <h4 className="text-xs font-bold text-text-slate-medium uppercase tracking-wider">
                  Benefits & Perks
                </h4>
                <ul className="list-disc pl-5 flex flex-col gap-1.5 text-text-dark font-normal">
                  {benefits.map((item, idx) => (
                    <li key={idx} className="pl-1">{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
