export interface HealthStatus {
  status: string;
  onnx_loaded: boolean;
  model_file: string | null;
  architecture: string;
  input_size: number;
  classes: string[];
  default_temperature: number;
  default_threshold: number;
  available_checkpoints: string[];
}

export interface ModelInfo {
  onnx_loaded: boolean;
  model_file: string | null;
  architecture: string;
  input_name: string | null;
  input_shape: Array<number | string>;
  output_shape: Array<number | string>;
  classes: string[];
  default_temperature: number;
  default_threshold: number;
  available_checkpoints: string[];
  metadata: Record<string, unknown>;
}

export interface PredictResponse {
  filename: string;
  image_width: number;
  image_height: number;
  architecture: string;
  verdict: "OPEN" | "CLOSED" | string;
  is_closed: boolean;
  prob_closed: number;
  prob_open: number;
  logits: number[];
  temperature: number;
  threshold: number;
  brightness_mean: number;
  contrast_std: number;
  low_light_warning: boolean;
  inference_ms: number;
  preprocessed_preview_data_url: string;
}

export interface BatchFrameItem {
  index: number;
  filename: string;
  verdict: string;
  is_closed: boolean;
  prob_closed: number;
  brightness_mean: number;
}

export interface BatchPredictResponse {
  count: number;
  closed_count: number;
  open_count: number;
  closed_ratio: number;
  window: number;
  perclos_series: number[];
  max_perclos: number | null;
  temperature: number;
  threshold: number;
  total_inference_ms: number;
  frames: BatchFrameItem[];
}

export interface PerclosResponse {
  window: number;
  n_frames: number;
  closed_ratio: number;
  perclos_series: number[];
  max_perclos: number | null;
  note: string;
}

export interface AnalyticsOverview {
  csv_reports: Record<string, Array<Record<string, unknown>>>;
  json_reports: Record<string, unknown>;
  plots: string[];
  examples: string[];
}

export interface SessionLogEntry {
  id: string;
  timestamp: string;
  filename: string;
  verdict: string;
  prob_closed: number;
  threshold: number;
  temperature: number;
  brightness_mean: number;
  inference_ms: number;
}
