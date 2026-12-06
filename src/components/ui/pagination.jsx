"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function paginate(items = [], page = 1, pageSize = 5) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return {
    rows: items.slice(start, start + pageSize),
    page: current,
    totalPages,
    startIndex: items.length ? start + 1 : 0,
    endIndex: Math.min(start + pageSize, items.length),
  };
}

export function TablePagination({
  totalItems,
  page,
  pageSize = 5,
  onPageChange,
}) {
  if (totalItems <= pageSize) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize + 1;
  const end = Math.min(current * pageSize, totalItems);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 text-xs text-muted-foreground">
      <span className="tabular-nums">
        Menampilkan {start}–{end} dari {totalItems} data
      </span>
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant="outline"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
          aria-label="Halaman sebelumnya"
          className="h-8 px-2.5"
        >
          <ChevronLeft className="size-3.5" />
        </Button>
        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={cn(
              "h-8 min-w-8 rounded-full px-2.5 font-mono text-xs font-medium transition-colors cursor-pointer",
              p === current
                ? "bg-obsidian text-white"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {p}
          </button>
        ))}
        <Button
          size="sm"
          variant="outline"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
          aria-label="Halaman berikutnya"
          className="h-8 px-2.5"
        >
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
