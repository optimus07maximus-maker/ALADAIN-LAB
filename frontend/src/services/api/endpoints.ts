import { apiClient } from "./client";

export type HealthResponse = {
  status: "ok";
  service: "aladain-lab-api";
  timestamp: string;
};

export async function getHealth(): Promise<HealthResponse> {
  const { data } = await apiClient.get<HealthResponse>("/health");
  return data;
}
