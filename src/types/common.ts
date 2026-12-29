export type StatusVariant =
  | "success"
  | "warning"
  | "critical"
  | "pending"
  | "info"
  | "neutral";

export type DisasterType =
  | "banjir"
  | "gempa_bumi"
  | "tanah_longsor"
  | "kebakaran_hutan"
  | "tsunami"
  | "erupsi_gunung"
  | "angin_puting_beliung"
  | "kekeringan"
  | "lainnya";

export type IncidentStatus =
  | "screening"
  | "verified"
  | "assessment"
  | "active_response"
  | "recovery"
  | "closed";

export interface PaginationParams {
  page: number;
  limit: number;
  total?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: PaginationParams;
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
  details?: Record<string, string[]>;
}
