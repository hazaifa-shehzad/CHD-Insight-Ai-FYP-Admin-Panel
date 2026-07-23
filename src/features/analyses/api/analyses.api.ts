import { apiClient } from "@/lib/api/client";

import type {
  AdminAnalysisDetails,
  AnalysesQuery,
  PaginatedAnalyses,
  RetryAnalysisPayload,
  RetryAnalysisResponse,
} from "@/features/analyses/types/analysis.types";

const ANALYSES_ENDPOINT = "/admin/analyses";

export interface AnalysisReportDownload {
  blob: Blob;
  filename: string;
}

const getReportFilename = (
  contentDisposition: string | undefined,
  analysisId: string,
): string => {
  if (contentDisposition) {
    const encodedFilename = contentDisposition.match(
      /filename\*\s*=\s*(?:UTF-8'')?([^;]+)/i,
    )?.[1];
    const regularFilename =
      contentDisposition.match(/filename\s*=\s*"([^"]+)"/i)?.[1] ??
      contentDisposition.match(/filename\s*=\s*([^;]+)/i)?.[1];
    const headerFilename = encodedFilename ?? regularFilename;

    if (headerFilename) {
      const unquotedFilename = headerFilename.trim().replace(/^["']|["']$/g, "");

      try {
        return decodeURIComponent(unquotedFilename);
      } catch {
        return unquotedFilename;
      }
    }
  }

  return `analysis-${analysisId}-report.pdf`;
};

const cleanParams = (query: AnalysesQuery): Record<string, string | number> => {
  const params: Record<string, string | number> = {
    page: query.page,
    pageSize: query.pageSize,
    sortBy: query.sortBy ?? "queuedAt",
    sortOrder: query.sortOrder ?? "desc",
  };

  if (query.search) params.search = query.search;
  if (query.status && query.status !== "all") params.status = query.status;
  if (query.modality && query.modality !== "all") {
    params.modality = query.modality;
  }

  return params;
};

export async function getAnalyses(
  query: AnalysesQuery,
  signal?: AbortSignal,
): Promise<PaginatedAnalyses> {
  const response = await apiClient.get<PaginatedAnalyses>(ANALYSES_ENDPOINT, {
    params: cleanParams(query),
    signal,
  });

  return response.data;
}

export async function getAnalysisById(
  analysisId: string,
  signal?: AbortSignal,
): Promise<AdminAnalysisDetails> {
  const response = await apiClient.get<AdminAnalysisDetails>(
    `${ANALYSES_ENDPOINT}/${encodeURIComponent(analysisId)}`,
    { signal },
  );

  return response.data;
}

export async function downloadAnalysisReport(
  analysisId: string,
): Promise<AnalysisReportDownload> {
  const response = await apiClient.get<Blob>(
    `${ANALYSES_ENDPOINT}/${encodeURIComponent(analysisId)}/report`,
    { responseType: "blob" },
  );
  const contentDisposition = response.headers["content-disposition"];

  return {
    blob: response.data,
    filename: getReportFilename(
      typeof contentDisposition === "string" ? contentDisposition : undefined,
      analysisId,
    ),
  };
}

export async function retryAnalysis(
  analysisId: string,
  payload: RetryAnalysisPayload,
): Promise<RetryAnalysisResponse> {
  const response = await apiClient.post<RetryAnalysisResponse>(
    `${ANALYSES_ENDPOINT}/${encodeURIComponent(analysisId)}/retry`,
    payload,
  );

  return response.data;
}
