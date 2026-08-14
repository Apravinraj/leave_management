export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface HealthStatusResponse {
  status: string;
  message: string;
  timestamp: string;
  version: string;
}
