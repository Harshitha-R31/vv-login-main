import type { ApiResponse } from "../../shared/types";

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export async function apiRequest(
  path: string,
  init?: RequestInit
): Promise<{ response: Response; data: ApiResponse }> {
  const response = await fetch(`${apiBaseUrl}${path}`, init);
  const data = (await response.json()) as ApiResponse;
  return { response, data };
}
