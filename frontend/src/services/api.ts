import type {
  AnalyticsOverview,
  BatchPredictResponse,
  HealthStatus,
  ModelInfo,
  PerclosResponse,
  PredictResponse,
} from "../types/eyeState";

export const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") || "http://localhost:8000";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = (await res.json()) as { detail?: string };
      if (data.detail) message = data.detail;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(): Promise<HealthStatus> {
  const res = await fetch(`${API_BASE}/health`);
  return handleResponse<HealthStatus>(res);
}

export async function fetchModelInfo(): Promise<ModelInfo> {
  const res = await fetch(`${API_BASE}/api/v1/model-info`);
  return handleResponse<ModelInfo>(res);
}

export async function fetchAnalyticsOverview(): Promise<AnalyticsOverview> {
  const res = await fetch(`${API_BASE}/api/v1/analytics/overview`);
  return handleResponse<AnalyticsOverview>(res);
}

export async function predictEyeCrop(
  file: File,
  threshold: number,
  temperature: number
): Promise<PredictResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("threshold", threshold.toFixed(3));
  form.append("temperature", temperature.toFixed(3));

  const res = await fetch(`${API_BASE}/api/v1/predict`, {
    method: "POST",
    body: form,
  });
  return handleResponse<PredictResponse>(res);
}

export async function predictEyeSequence(
  files: File[],
  windowSize: number,
  threshold: number,
  temperature: number
): Promise<BatchPredictResponse> {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  form.append("window", String(windowSize));
  form.append("threshold", threshold.toFixed(3));
  form.append("temperature", temperature.toFixed(3));

  const res = await fetch(`${API_BASE}/api/v1/predict/batch`, {
    method: "POST",
    body: form,
  });
  return handleResponse<BatchPredictResponse>(res);
}

export async function simulatePerclos(closedFlags: number[], windowSize: number): Promise<PerclosResponse> {
  const res = await fetch(`${API_BASE}/api/v1/perclos/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ closed_flags: closedFlags, window: windowSize }),
  });
  return handleResponse<PerclosResponse>(res);
}
