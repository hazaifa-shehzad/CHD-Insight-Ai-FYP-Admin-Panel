"use client";

import * as React from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiMoreHorizontal,
} from "react-icons/fi";

import { Button, cn } from "@/components/ui/button";

export interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  className?: string;
  disabled?: boolean;
  labels?: {
    previous?: string;
    next?: string;
    page?: (page: number) => string;
  };
}

function buildPages(
  page: number,
  pageCount: number,
  siblingCount: number,
): Array<number | "ellipsis"> {
  if (pageCount <= 1) return [1];

  const current = Math.min(Math.max(page, 1), pageCount);
  const start = Math.max(2, current - siblingCount);
  const end = Math.min(pageCount - 1, current + siblingCount);
  const result: Array<number | "ellipsis"> = [1];

  if (start > 2) result.push("ellipsis");
  for (let value = start; value <= end; value += 1) result.push(value);
  if (end < pageCount - 1) result.push("ellipsis");
  if (pageCount > 1) result.push(pageCount);

  return result;
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblingCount = 1,
  className,
  disabled = false,
  labels,
}: PaginationProps) {
  const safePageCount = Math.max(pageCount, 1);
  const safePage = Math.min(Math.max(page, 1), safePageCount);
  const pages = React.useMemo(
    () => buildPages(safePage, safePageCount, siblingCount),
    [safePage, safePageCount, siblingCount],
  );

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-between gap-3", className)}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || safePage <= 1}
        onClick={() => onPageChange(safePage - 1)}
      >
        <FiChevronLeft aria-hidden="true" />
        <span className="hidden sm:inline">{labels?.previous ?? "Previous"}</span>
      </Button>

      <div className="flex items-center gap-1">
        {pages.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              className="flex size-9 items-center justify-center text-muted-foreground"
              aria-hidden="true"
            >
              <FiMoreHorizontal />
            </span>
          ) : (
            <Button
              key={item}
              type="button"
              size="icon"
              variant={item === safePage ? "default" : "ghost"}
              className="size-9"
              aria-label={labels?.page?.(item) ?? `Go to page ${item}`}
              aria-current={item === safePage ? "page" : undefined}
              disabled={disabled}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ),
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || safePage >= safePageCount}
        onClick={() => onPageChange(safePage + 1)}
      >
        <span className="hidden sm:inline">{labels?.next ?? "Next"}</span>
        <FiChevronRight aria-hidden="true" />
      </Button>
    </nav>
  );
}
