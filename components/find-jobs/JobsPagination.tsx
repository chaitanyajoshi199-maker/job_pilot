"use client";

import { Button } from "@/components/ui/button";

type JobsPaginationProps = {
  currentPage: number;
  totalPages: number;
  totalResults: number;
  resultsPerPage: number;
  onPageChange: (page: number) => void;
};

export function JobsPagination({
  currentPage,
  totalPages,
  totalResults,
  resultsPerPage,
  onPageChange,
}: JobsPaginationProps) {
  const startResult = totalResults === 0 ? 0 : (currentPage - 1) * resultsPerPage + 1;
  const endResult = Math.min(currentPage * resultsPerPage, totalResults);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Logic to show 1, 2, 3, ..., totalPages as shown in the design image
      if (currentPage <= 3) {
        pages.push(1, 2, 3, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage, "...", totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border w-full mt-4">
      {/* Count Range Status */}
      <span className="text-xs text-text-secondary font-medium text-center sm:text-left">
        Showing <span className="text-text-primary font-semibold">{startResult}</span> to{" "}
        <span className="text-text-primary font-semibold">{endResult}</span> of{" "}
        <span className="text-text-primary font-semibold">{totalResults}</span> results
      </span>

      {/* Pagination Controls */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {/* Previous Button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="h-8 sm:h-9 px-2.5 sm:px-3 text-xs"
        >
          Previous
        </Button>

        {/* Page Buttons */}
        {getPageNumbers().map((page, index) => {
          if (page === "...") {
            return (
              <span
                key={`ellipses-${index}`}
                className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center text-text-muted text-xs sm:text-sm"
              >
                ...
              </span>
            );
          }

          const pageNum = page as number;
          const isActive = currentPage === pageNum;

          return (
            <button
              key={`page-${pageNum}`}
              onClick={() => onPageChange(pageNum)}
              className={`h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center text-xs font-semibold rounded-md transition-all border ${
                isActive
                  ? "bg-accent-muted border-accent text-accent"
                  : "bg-surface border-border text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        {/* Next Button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="h-8 sm:h-9 px-2.5 sm:px-3 text-xs"
        >
          Next
        </Button>
      </div>
    </div>
  );
}
