import * as React from "react";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface TableSkeletonProps {
  columns?: number;
  rows?: number;
  showToolbar?: boolean;
}

export function TableSkeleton({
  columns = 5,
  rows = 6,
  showToolbar = true,
}: TableSkeletonProps) {
  return (
    <div aria-busy="true" aria-label="Loading table" className="space-y-4">
      {showToolbar ? (
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-10 w-full max-w-sm" />
          <Skeleton className="hidden h-10 w-28 sm:block" />
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              {Array.from({ length: columns }).map((_, index) => (
                <TableHead key={index}>
                  <Skeleton className="h-4 w-20" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <TableRow key={rowIndex}>
                {Array.from({ length: columns }).map((_, columnIndex) => (
                  <TableCell key={columnIndex}>
                    <Skeleton
                      className={
                        columnIndex === 0 ? "h-4 w-32" : "h-4 w-20"
                      }
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
