import { AlertCircle, CheckCircle2 } from "lucide-react";

interface CompletionIndicatorProps {
  completionPercentage?: number;
  missingFields?: string[];
}

export function CompletionIndicator({
  completionPercentage = 70,
  missingFields = ["PHONE", "LOCATION", "EDUCATION"],
}: CompletionIndicatorProps) {
  const radius = 36;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  const isComplete = completionPercentage === 100;

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 sm:p-6 shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_-1px_rgba(0,0,0,0.1)] flex flex-col-reverse sm:flex-row items-center justify-between gap-4 transition-all duration-200">
      <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-3 sm:gap-4">
        {/* Icon */}
        <div
          className={`p-2 rounded-full flex items-center justify-center shrink-0 ${
            isComplete ? "bg-success-lightest text-success" : "bg-error/10 text-error"
          }`}
        >
          {isComplete ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
        </div>
        
        {/* Text and Tags */}
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold text-text-primary flex items-center justify-center sm:justify-start gap-2">
            {isComplete ? "Profile complete" : "Profile needs attention"}
          </h2>
          <p className="text-sm font-medium text-text-secondary">
            {isComplete
              ? "Your profile is fully complete! You're ready to get tailored matches and generate high-quality resumes."
              : "Complete the missing fields to improve your chance of getting tailored matches and generating quality resumes."}
          </p>
          {!isComplete && missingFields.length > 0 && (
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1">
              {missingFields.map((field) => (
                <span
                  key={field}
                  className="px-2 py-0.5 rounded-sm text-[10px] font-bold bg-error/10 text-error tracking-wider"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Completion Ring */}
      <div className="relative shrink-0 flex items-center justify-center w-24 h-24">
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="48"
            cy="48"
            r={radius}
            className="stroke-border-light"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress circle */}
          <circle
            cx="48"
            cy="48"
            r={radius}
            className={isComplete ? "stroke-success" : "stroke-error"}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute text-xl font-bold ${isComplete ? "text-success" : "text-text-primary"}`}>
          {completionPercentage}%
        </span>
      </div>
    </div>
  );
}
