import { getAuthToken } from "./auth";

export const API_ORIGIN =
  process.env.NEXT_PUBLIC_API_ORIGIN?.replace(/\/$/, "") ?? "http://localhost:8000";

export const API_V1_BASE = `${API_ORIGIN}/api/v1`;

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function warmUpApi(): void {
  void fetch(`${API_V1_BASE}/health`, { method: "GET", cache: "no-store" }).catch(() => {});
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const maxAttempts = 3;
  let response: Response | undefined;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      response = await fetch(`${API_V1_BASE}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...init?.headers,
        },
      });
      break;
    } catch {
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
        continue;
      }
      throw new Error(
        "Unable to connect to the server right now. It may be waking up—please wait a few seconds and try again.",
      );
    }
  }

  if (!response) {
    throw new Error(
      "Unable to connect to the server right now. It may be waking up—please wait a few seconds and try again.",
    );
  }
  if (!response.ok) {
    let detail = `Pynora API error: ${response.status}`;
    try {
      const err = (await response.json()) as { detail?: string };
      if (err.detail) detail = err.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new ApiError(response.status, detail);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
