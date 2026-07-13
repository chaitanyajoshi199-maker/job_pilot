import { Building2, Sparkles, AlertCircle, HelpCircle, GraduationCap, Globe, BookOpen, Layers, Users, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export type CompanyResearchDossier = {
  companyOverview: string;
  techStack: string[];
  culture: string[];
  whyThisRole: string;
  yourEdge: string[];
  gapsToAddress: string[];
  smartQuestions: string[];
  interviewPrep: string[];
  sources: string[];
};

type CompanyResearchProps = {
  companyName: string;
  dossier: CompanyResearchDossier | null;
  onResearch: () => void;
  isResearching: boolean;
  sourceUrl?: string;
};

export function CompanyResearch({
  companyName,
  dossier,
  onResearch,
  isResearching,
  sourceUrl,
}: CompanyResearchProps) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col gap-6 w-full">
      {/* Card Header */}
      <div className="flex items-center justify-between border-b border-border-light pb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-accent-light flex items-center justify-center shrink-0 border border-accent/15">
            <Globe className="h-4 w-4 text-accent" />
          </div>
          <h3 className="text-base font-semibold text-text-primary">
            Company Research
          </h3>
        </div>

        {/* Research Button (Only visible if research is NOT done yet, or maybe allow re-researching) */}
        {!dossier && (
          <Button
            onClick={onResearch}
            disabled={isResearching}
            className="h-9 px-4 py-2 bg-accent hover:bg-accent-dark text-accent-foreground rounded-md text-xs font-semibold flex items-center gap-2 transition-colors shrink-0 disabled:opacity-50 disabled:pointer-events-none"
          >
            {isResearching ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Researching...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Research Company
              </>
            )}
          </Button>
        )}
      </div>

      {/* Content Section */}
      {isResearching ? (
        <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
          <Loader2 className="h-10 w-10 text-accent animate-spin" />
          <div className="flex flex-col gap-1 max-w-[320px]">
            <h4 className="text-sm font-semibold text-text-primary">
              Browsing {companyName}'s Website
            </h4>
            <p className="text-xs text-text-muted">
              Our AI agent is initiating a cloud browser session with Browserbase to analyze company details, culture, stack, and interview topics. This may take up to a minute.
            </p>
          </div>
        </div>
      ) : dossier ? (
        /* Researched Dossier Layout */
        <div className="flex flex-col gap-6 text-sm text-text-primary">
          {/* Overview & Why This Role */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-b border-border-light pb-6">
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-text-slate-medium uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-text-secondary" />
                Company Overview
              </span>
              <p className="text-text-dark font-medium leading-relaxed">
                {dossier.companyOverview}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-bold text-text-slate-medium uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-text-secondary" />
                Why This Role Exists
              </span>
              <p className="text-text-dark font-medium leading-relaxed">
                {dossier.whyThisRole}
              </p>
            </div>
          </div>

          {/* Two-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-b border-border-light pb-6">
            {/* Left Column: Tech Stack, Culture, Interview Prep */}
            <div className="flex flex-col gap-6">
              {/* Tech Stack */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-text-slate-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-text-secondary" />
                  Tech Stack
                </span>
                {dossier.techStack && dossier.techStack.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {dossier.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="bg-surface-tertiary border border-border px-2 py-0.5 rounded-md text-xs font-semibold text-text-dark"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-text-muted italic">Not specified.</span>
                )}
              </div>

              {/* Culture */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-text-slate-medium uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-text-secondary" />
                  Culture & Working Style
                </span>
                {dossier.culture && dossier.culture.length > 0 ? (
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-text-dark">
                    {dossier.culture.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-text-muted italic">Not specified.</span>
                )}
              </div>

              {/* Interview Prep */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-text-slate-medium uppercase tracking-wider flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-text-secondary" />
                  Interview Prep
                </span>
                {dossier.interviewPrep && dossier.interviewPrep.length > 0 ? (
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-text-dark">
                    {dossier.interviewPrep.map((prep, i) => (
                      <li key={i}>{prep}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-text-muted italic">Not specified.</span>
                )}
              </div>
            </div>

            {/* Right Column: Your Edge, Gaps to Address, Smart Questions */}
            <div className="flex flex-col gap-6">
              {/* Your Edge (Highlighted) */}
              <div className="bg-success-lightest border border-success-light/35 rounded-xl p-4 flex flex-col gap-2">
                <span className="text-[10px] font-bold text-success-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-success" />
                  Your Edge
                </span>
                {dossier.yourEdge && dossier.yourEdge.length > 0 ? (
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-success-foreground font-medium">
                    {dossier.yourEdge.map((edge, i) => (
                      <li key={i}>{edge}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-success-foreground/70 italic">None highlighted.</span>
                )}
              </div>

              {/* Gaps to Address */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-text-slate-medium uppercase tracking-wider flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5 text-text-secondary" />
                  Framing Gap Skills
                </span>
                {dossier.gapsToAddress && dossier.gapsToAddress.length > 0 ? (
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-text-dark">
                    {dossier.gapsToAddress.map((gap, i) => (
                      <li key={i}>{gap}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-text-muted italic">No gaps analyzed.</span>
                )}
              </div>

              {/* Smart Questions */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-text-slate-medium uppercase tracking-wider flex items-center gap-1.5">
                  <HelpCircle className="h-3.5 w-3.5 text-text-secondary" />
                  Questions to Ask
                </span>
                {dossier.smartQuestions && dossier.smartQuestions.length > 0 ? (
                  <ul className="list-disc pl-5 flex flex-col gap-1 text-text-dark">
                    {dossier.smartQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-text-muted italic">None suggested.</span>
                )}
              </div>
            </div>
          </div>

           {/* Sources Section */}
          {(() => {
            const filteredSources = (dossier.sources || []).filter((src) => {
              try {
                const urlObj = new URL(src);
                if (urlObj.hostname.includes("adzuna.")) return false;
                // Reject hostnames with invalid characters like commas or spaces
                return /^[a-zA-Z0-9.-]+$/.test(urlObj.hostname);
              } catch (_) {
                return false;
              }
            });

            // Smart client-side fallback: use hyphenated domain name for multi-word companies
            const cleanName = companyName.replace(/[^a-zA-Z0-9\s]/g, "").replace(/\s+/g, " ").trim();
            const domainName = cleanName.includes(" ")
              ? cleanName.replace(/\s+/g, "-").toLowerCase()
              : cleanName.toLowerCase();
            const fallbackUrl = `https://www.${domainName}.com`;

            const activeSource = filteredSources[0] || fallbackUrl;
            let displayHost = activeSource;
            try {
              displayHost = new URL(activeSource).hostname;
            } catch (_) {}

            return (
              <div className="flex items-center gap-2 text-xs text-text-muted font-medium flex-wrap border-t border-border-light pt-4 mt-2">
                <span>Go to company website:</span>
                <a
                  href={activeSource}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline flex items-center gap-1 inline-flex font-semibold"
                >
                  {displayHost}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            );
          })()}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-12 h-12 bg-surface-tertiary border border-border flex items-center justify-center rounded-xl shadow-[0px_1px_2px_rgba(0,0,0,0.02)] mb-3">
            <Building2 className="h-6 w-6 text-text-secondary" />
          </div>
          <h3 className="text-sm font-semibold text-text-primary mb-1">
            No research yet
          </h3>
          <p className="text-xs text-text-secondary max-w-[280px]">
            Click "Research Company" to let the AI browse {companyName}'s public pages and build a dossier.
          </p>
        </div>
      )}
    </div>
  );
}
