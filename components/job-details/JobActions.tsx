import { Button } from "@/components/ui/button";

type JobActionsProps = {
  company: string;
  externalApplyUrl: string | null;
  sourceUrl: string;
};

export function JobActions({
  company,
  externalApplyUrl,
  sourceUrl,
}: JobActionsProps) {
  const applyUrl = externalApplyUrl || sourceUrl;

  if (!applyUrl) return null;

  return (
    <div className="w-full mt-4">
      <Button
        className="w-full h-12 bg-accent hover:bg-accent-dark text-accent-foreground font-semibold rounded-xl text-sm shadow-md transition-colors flex items-center justify-center"
        asChild
      >
        <a href={applyUrl} target="_blank" rel="noopener noreferrer">
          Apply Now at {company}
        </a>
      </Button>
    </div>
  );
}
