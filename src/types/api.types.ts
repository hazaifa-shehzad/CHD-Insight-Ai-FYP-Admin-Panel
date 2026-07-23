export interface ApiMeta {
  requestId?: string;
  timestamp?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: ApiMeta;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor?: string;
  total: number;
}

export interface ApiErrorBody {
  message?: string | string[];
  code?: string;
  errors?: Record<string, string[]>;
  details?: unknown;
}
