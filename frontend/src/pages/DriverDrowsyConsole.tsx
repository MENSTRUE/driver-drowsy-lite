import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Download,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Info,
  Layers,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  API_BASE,
  fetchAnalyticsOverview,
  fetchHealth,
  fetchModelInfo,
  predictEyeCrop,
  predictEyeSequence,
  simulatePerclos,
} from "../services/api";
import type {
  AnalyticsOverview,
  BatchPredictResponse,
  HealthStatus,
  ModelInfo,
  PerclosResponse,
  PredictResponse,
  SessionLogEntry,
} from "../types/eyeState";

type ActiveTab = "inspector" | "perclos" | "benchmark" | "evidence";

function toNumeric(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const n = Number(val);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export const DriverDrowsyConsole: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("inspector");
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [apiOffline, setApiOffline] = useState(false);

  // Tab 1: Single Eye-Crop Inspector
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [threshold, setThreshold] = useState<number>(0.555);
  const [temperature, setTemperature] = useState<number>(1.51);
  const [isPredicting, setIsPredicting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [sessionLogs, setSessionLogs] = useState<SessionLogEntry[]>([]);

  // Tab 2: Sequence & PERCLOS Lab
  const [seqFiles, setSeqFiles] = useState<File[]>([]);
  const [perclosWindow, setPerclosWindow] = useState<number>(5);
  const [isBatchRunning, setIsBatchRunning] = useState<boolean>(false);
  const [batchResult, setBatchResult] = useState<BatchPredictResponse | null>(null);
  const [manualFlags, setManualFlags] = useState<number[]>([
    0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0,
  ]);
  const [simResult, setSimResult] = useState<PerclosResponse | null>(null);

  // Tab 3 & 4: Benchmark & Evidence
  const [selectedCsv, setSelectedCsv] = useState<string>("");
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string } | null>(null);

  const singleInputRef = useRef<HTMLInputElement | null>(null);
  const batchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchHealth(), fetchModelInfo(), fetchAnalyticsOverview()])
      .then(([h, m, a]) => {
        if (!active) return;
        setHealth(h);
        setModelInfo(m);
        setAnalytics(a);
        setThreshold(Number(h.default_threshold.toFixed(3)));
        setTemperature(Number(h.default_temperature.toFixed(3)));
        setApiOffline(false);
        const csvKeys = Object.keys(a.csv_reports);
        if (csvKeys.length > 0) {
          setSelectedCsv(
            csvKeys.includes("validation_comparison.csv") ? "validation_comparison.csv" : csvKeys[0]
          );
        }
      })
      .catch(() => {
        if (!active) return;
        setApiOffline(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (apiOffline) return;
    simulatePerclos(manualFlags, Math.min(perclosWindow, manualFlags.length))
      .then((res) => setSimResult(res))
      .catch(() => undefined);
  }, [manualFlags, perclosWindow, apiOffline]);

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMsg(null);
  };

  const resetCalibratedDefaults = () => {
    setThreshold(Number((health?.default_threshold ?? 0.555).toFixed(3)));
    setTemperature(Number((health?.default_temperature ?? 1.51).toFixed(3)));
  };

  const handlePredict = async () => {
    if (!selectedFile) {
      setErrorMsg("Select an eye-crop image (PNG/JPG/WEBP) first.");
      return;
    }
    setIsPredicting(true);
    setErrorMsg(null);
    try {
      const res = await predictEyeCrop(selectedFile, threshold, temperature);
      setResult(res);
      const entry: SessionLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toLocaleTimeString(),
        filename: res.filename,
        verdict: res.verdict,
        prob_closed: res.prob_closed,
        threshold: res.threshold,
        temperature: res.temperature,
        brightness_mean: res.brightness_mean,
        inference_ms: res.inference_ms,
      };
      setSessionLogs((prev) => [entry, ...prev].slice(0, 60));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Prediction request failed.");
    } finally {
      setIsPredicting(false);
    }
  };

  const handleBatchPredict = async () => {
    if (seqFiles.length === 0) return;
    setIsBatchRunning(true);
    try {
      const res = await predictEyeSequence(seqFiles, perclosWindow, threshold, temperature);
      setBatchResult(res);
    } catch {
      // handled cleanly by state
    } finally {
      setIsBatchRunning(false);
    }
  };

  const exportSessionCsv = () => {
    if (sessionLogs.length === 0) return;
    const headers = [
      "timestamp",
      "filename",
      "verdict",
      "prob_closed",
      "threshold",
      "temperature",
      "brightness_mean",
      "inference_ms",
    ];
    const rows = sessionLogs.map((r) =>
      [
        r.timestamp,
        `"${r.filename.replace(/"/g, '""')}"`,
        r.verdict,
        r.prob_closed,
        r.threshold,
        r.temperature,
        r.brightness_mean,
        r.inference_ms,
      ].join(",")
    );
    const csvText = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "day58_eye_state_session_log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Parsed JSON summaries from reports/
  const testMetrics = (analytics?.json_reports["test_metrics.json"] ?? null) as Record<string, unknown> | null;
  const onnxVal = (analytics?.json_reports["onnx_validation.json"] ?? null) as Record<string, unknown> | null;

  // Validation model comparison chart
  const valCompData = useMemo(() => {
    const rows = analytics?.csv_reports["validation_comparison.csv"] || [];
    return rows.map((row, idx) => {
      const firstKey = Object.keys(row)[0];
      const name = String(row[firstKey] ?? `model_${idx}`);
      return {
        model: name,
        macro_f1: Number((toNumeric(row.macro_f1) ?? 0).toFixed(4)),
        balanced_accuracy: Number((toNumeric(row.balanced_accuracy) ?? 0).toFixed(4)),
        recall_closed: Number((toNumeric(row.recall_closed) ?? 0).toFixed(4)),
        roc_auc: Number((toNumeric(row.roc_auc) ?? 0).toFixed(4)),
      };
    });
  }, [analytics]);

  // Training history chart (tiny_cnn vs mobilenet_v3_small)
  const learningCurveData = useMemo(() => {
    const tiny = analytics?.csv_reports["history_tiny_cnn.csv"] || [];
    const mob = analytics?.csv_reports["history_mobilenet_v3_small.csv"] || [];
    const maxLen = Math.max(tiny.length, mob.length);
    const out: Array<{ epoch: number; tiny_cnn: number | null; mobilenet_v3_small: number | null }> = [];
    for (let i = 0; i < maxLen; i++) {
      out.push({
        epoch: toNumeric(tiny[i]?.epoch ?? mob[i]?.epoch) ?? i + 1,
        tiny_cnn: tiny[i] ? toNumeric(tiny[i].val_macro_f1) : null,
        mobilenet_v3_small: mob[i] ? toNumeric(mob[i].val_macro_f1) : null,
      });
    }
    return out;
  }, [analytics]);

  // Robustness stress test chart
  const robustnessData = useMemo(() => {
    const rows = analytics?.csv_reports["robustness.csv"] || [];
    return rows.map((r) => ({
      condition: String(r.condition ?? ""),
      macro_f1: Number((toNumeric(r.macro_f1) ?? 0).toFixed(4)),
      recall_closed: Number((toNumeric(r.recall_closed) ?? 0).toFixed(4)),
    }));
  }, [analytics]);

  // PERCLOS chart data (either from uploaded batch or interactive timeline)
  const perclosChartData = useMemo(() => {
    if (batchResult && batchResult.perclos_series.length > 0) {
      return batchResult.perclos_series.map((val, idx) => ({
        step: `W${idx + 1}`,
        perclos_pct: Number((val * 100).toFixed(1)),
      }));
    }
    if (simResult && simResult.perclos_series.length > 0) {
      return simResult.perclos_series.map((val, idx) => ({
        step: `W${idx + 1}`,
        perclos_pct: Number((val * 100).toFixed(1)),
      }));
    }
    return [];
  }, [batchResult, simResult]);

  const totalAssetsCount = (analytics?.plots.length ?? 0) + (analytics?.examples.length ?? 0);
  const activeCsvRows = analytics && selectedCsv ? analytics.csv_reports[selectedCsv] || [] : [];
  const activeCsvColumns = activeCsvRows.length > 0 ? Object.keys(activeCsvRows[0]) : [];

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0b101b]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/35 bg-cyan-500/10 font-mono text-sm font-bold text-cyan-400">
              58
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-base font-semibold tracking-tight text-white">DriverDrowsy Lite</h1>
                <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                  {health?.architecture || "TINY_CNN"} ONNX
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Binary Eye-State Perception Console (Open / Closed on 64x64 Eye Crops)
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#0f1624] p-1">
            <button
              type="button"
              onClick={() => setActiveTab("inspector")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "inspector"
                  ? "bg-slate-800 text-cyan-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Eye Inspector
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("perclos")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "perclos"
                  ? "bg-slate-800 text-cyan-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              PERCLOS Lab
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("benchmark")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "benchmark"
                  ? "bg-slate-800 text-cyan-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Benchmark & Robustness
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("evidence")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "evidence"
                  ? "bg-slate-800 text-cyan-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Plots & Evidence ({totalAssetsCount})
            </button>
          </nav>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                apiOffline ? "bg-rose-500" : health?.onnx_loaded ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            <span className={apiOffline ? "text-rose-400" : "text-emerald-300"}>
              {apiOffline
                ? "API OFFLINE"
                : health?.onnx_loaded
                ? `ONNX READY (${health.input_size}x${health.input_size})`
                : "MODEL DEGRADED"}
            </span>
          </div>
        </div>
      </header>

      {/* Claim Boundary Notice Bar */}
      <div className="border-b border-slate-800/70 bg-[#0d1424]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-2.5 px-5 py-2 text-xs text-slate-300">
          <Info className="h-4 w-4 shrink-0 text-cyan-400" />
          <span>
            <strong className="text-slate-100">Research Scope Boundary:</strong> Evaluates single eye-crop state
            (OPEN vs CLOSED) trained on MRL Eyes 2018_01. Does not perform face/eye localization, validated
            drowsiness diagnosis, or safety-critical vehicle monitoring.
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-[1440px] px-5 py-6">
        {/* TAB 1: EYE INSPECTOR */}
        {activeTab === "inspector" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Control Column */}
            <section className="flex flex-col gap-5 rounded-2xl border border-slate-800/90 bg-[#0d1320] p-5 lg:col-span-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Eye-Crop Perception Input
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-white">
                  Upload Eye Crop & Calibration Controls
                </h2>
              </div>

              <div
                onClick={() => singleInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileChange(e.dataTransfer.files?.[0] ?? null);
                }}
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-cyan-500/40 bg-[#090e18] px-4 py-7 text-center transition hover:border-cyan-400 hover:bg-[#0e1726]"
              >
                <input
                  ref={singleInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                />
                <Upload className="h-6 w-6 text-cyan-400" />
                <p className="mt-2.5 text-sm font-medium text-slate-200">
                  {selectedFile ? selectedFile.name : "Click or drag cropped eye image here"}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-500">
                  Grayscale 64x64 bilinear -&gt; {health?.model_file || "eye_state.onnx"} (0.18 MB)
                </p>
              </div>

              {/* Calibration Controls */}
              <div className="space-y-4 rounded-xl border border-slate-800 bg-[#090e18] p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-400" />
                    Validation Calibration
                  </span>
                  <button
                    type="button"
                    onClick={resetCalibratedDefaults}
                    className="flex items-center gap-1 font-mono text-[11px] text-cyan-400 hover:text-cyan-300"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset Defaults
                  </button>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">P(closed) Threshold</span>
                    <span className="font-mono text-cyan-400">{threshold.toFixed(3)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.95}
                    step={0.005}
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">Temperature Scaling (T)</span>
                    <span className="font-mono text-cyan-400">{temperature.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={4.0}
                    step={0.05}
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="button"
                disabled={isPredicting || !selectedFile || apiOffline}
                onClick={handlePredict}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Eye className="h-4 w-4" />
                {isPredicting ? "Classifying Eye State..." : "Classify Eye State (ONNX)"}
              </button>

              {/* Session Log */}
              <div className="border-t border-slate-800 pt-4">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Session Log ({sessionLogs.length})
                  </span>
                  <button
                    type="button"
                    disabled={sessionLogs.length === 0}
                    onClick={exportSessionCsv}
                    className="flex items-center gap-1 font-mono text-[11px] text-cyan-400 hover:text-cyan-300 disabled:opacity-40"
                  >
                    <Download className="h-3 w-3" />
                    Export CSV
                  </button>
                </div>

                {sessionLogs.length === 0 ? (
                  <p className="rounded-lg border border-slate-800/80 bg-[#090e18] p-3 text-center font-mono text-xs text-slate-500">
                    No eye-crop inferences recorded yet.
                  </p>
                ) : (
                  <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
                    {sessionLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#090e18] px-3 py-2 font-mono text-xs"
                      >
                        <div className="truncate pr-2 text-slate-300">{log.filename}</div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={
                              log.verdict === "CLOSED"
                                ? "font-semibold text-rose-400"
                                : "font-semibold text-emerald-400"
                            }
                          >
                            {log.verdict} ({(log.prob_closed * 100).toFixed(1)}%)
                          </span>
                          <span className="text-[10px] text-slate-500">{log.inference_ms.toFixed(2)} ms</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Right Telemetry Column */}
            <section className="flex flex-col gap-5 rounded-2xl border border-slate-800/90 bg-[#0d1320] p-5 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Calibrated ONNX Perception Telemetry
                </p>
                {result && (
                  <span className="flex items-center gap-1.5 font-mono text-xs text-cyan-400">
                    <Activity className="h-3.5 w-3.5" />
                    {result.inference_ms.toFixed(3)} ms | raw {result.image_width}x{result.image_height}px
                  </span>
                )}
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Eye State Verdict
                  </p>
                  <div className="mt-2">
                    {result ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-sm font-bold ${
                          result.is_closed
                            ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                            : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {result.is_closed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        {result.verdict}
                      </span>
                    ) : (
                      <span className="font-mono text-2xl font-bold text-slate-600">--</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    P(Closed) Calibrated
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-rose-400">
                    {result ? `${(result.prob_closed * 100).toFixed(2)}%` : "--"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    P(Open) Calibrated
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-emerald-400">
                    {result ? `${(result.prob_open * 100).toFixed(2)}%` : "--"}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Input Brightness
                  </p>
                  <p
                    className={`mt-2 font-mono text-2xl font-bold ${
                      result?.low_light_warning ? "text-amber-400" : "text-cyan-300"
                    }`}
                  >
                    {result ? result.brightness_mean.toFixed(1) : "--"}
                  </p>
                </div>
              </div>

              {result?.low_light_warning && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>
                    <strong>Low-Light Caution (brightness {result.brightness_mean.toFixed(1)}):</strong> Synthetic
                    robustness stress testing (dark_x0.4) showed macro-F1 drops from 0.9824 to 0.8605 under severe
                    underexposure.
                  </span>
                </div>
              )}

              {/* Probability Gauge Bar */}
              <div className="rounded-xl border border-slate-800 bg-[#090e18] p-4">
                <div className="mb-2 flex items-center justify-between font-mono text-xs">
                  <span className="text-emerald-400">OPEN (0.00)</span>
                  <span className="text-slate-400">Decision Threshold: {threshold.toFixed(3)}</span>
                  <span className="text-rose-400">CLOSED (1.00)</span>
                </div>
                <div className="relative h-4 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all duration-300 ${
                      result?.is_closed ? "bg-rose-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${result ? Math.min(100, result.prob_closed * 100) : 0}%` }}
                  />
                  <div
                    className="absolute top-0 h-full w-0.5 bg-white shadow"
                    style={{ left: `${threshold * 100}%` }}
                  />
                </div>
                {result && (
                  <p className="mt-2 font-mono text-[11px] text-slate-400">
                    Raw Logits: [open={result.logits[0]}, closed={result.logits[1]}] | T={result.temperature} |
                    Contrast STD={result.contrast_std}
                  </p>
                )}
              </div>

              {/* Side-by-side Image Inspection */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-3.5">
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Original Uploaded Eye Crop
                  </p>
                  <div className="flex aspect-square max-h-64 w-full items-center justify-center overflow-hidden rounded-lg bg-[#05080f]">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Original eye crop" className="h-full w-full object-contain" />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-600">
                        <Eye className="h-7 w-7" />
                        <span className="font-mono text-xs">Awaiting eye-crop upload</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#090e18] p-3.5">
                  <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Exact ONNX Tensor Input (64x64 Grayscale)
                  </p>
                  <div className="flex aspect-square max-h-64 w-full items-center justify-center overflow-hidden rounded-lg bg-[#05080f]">
                    {result ? (
                      <img
                        src={result.preprocessed_preview_data_url}
                        alt="Preprocessed 64x64 grayscale tensor"
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-600">
                        <Layers className="h-7 w-7" />
                        <span className="font-mono text-xs">Run inference to inspect 64x64 input</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: SEQUENCE & PERCLOS LAB */}
        {activeTab === "perclos" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs text-amber-200">
              <strong>PERCLOS Research Utility Notice:</strong> PERCLOS measures the sliding-window proportion of
              closed-eye frames. Because MRL Eyes 2018_01 consists of still images without drowsiness labels,
              drowsiness alert thresholds and window durations are <strong>not validated</strong>.
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-5 rounded-2xl border border-slate-800 bg-[#0d1320] p-5 lg:col-span-5">
                <div>
                  <h2 className="text-sm font-semibold text-white">1. Batch Eye-Crop Sequence (ONNX)</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Upload multiple eye-crop images (up to 60) to run batched ONNX inference and compute sliding
                    PERCLOS.
                  </p>
                </div>

                <div
                  onClick={() => batchInputRef.current?.click()}
                  className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-cyan-500/40 bg-[#090e18] px-4 py-6 text-center hover:border-cyan-400"
                >
                  <input
                    ref={batchInputRef}
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => setSeqFiles(Array.from(e.target.files || []).slice(0, 60))}
                  />
                  <Upload className="h-5 w-5 text-cyan-400" />
                  <p className="mt-2 text-xs font-medium text-slate-200">
                    {seqFiles.length > 0
                      ? `${seqFiles.length} frames selected`
                      : "Select multiple eye-crop images"}
                  </p>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-300">Sliding Window Size (W frames)</span>
                    <span className="font-mono text-cyan-400">{perclosWindow} frames</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={15}
                    step={1}
                    value={perclosWindow}
                    onChange={(e) => setPerclosWindow(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={seqFiles.length === 0 || isBatchRunning || apiOffline}
                    onClick={handleBatchPredict}
                    className="flex-1 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
                  >
                    {isBatchRunning ? "Running Batch..." : "Run Batch ONNX Sequence"}
                  </button>
                  {batchResult && (
                    <button
                      type="button"
                      onClick={() => setBatchResult(null)}
                      className="rounded-xl border border-slate-700 px-3 py-2.5 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      Clear Batch
                    </button>
                  )}
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    2. Interactive Frame Timeline Simulator (Click to Toggle)
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Active when no batch upload is loaded. Click any frame chip to flip OPEN (0) vs CLOSED (1).
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {manualFlags.map((flag, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setManualFlags((prev) => prev.map((v, i) => (i === idx ? (v === 1 ? 0 : 1) : v)))
                        }
                        className={`rounded-md border px-2.5 py-1.5 font-mono text-xs font-semibold transition ${
                          flag === 1
                            ? "border-rose-500/50 bg-rose-500/20 text-rose-300"
                            : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        F{idx + 1}: {flag === 1 ? "C" : "O"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-5 rounded-2xl border border-slate-800 bg-[#0d1320] p-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-slate-300">
                    Sliding-Window PERCLOS Curve ({batchResult ? "Uploaded ONNX Batch" : "Interactive Simulator"})
                  </h3>
                  <span className="font-mono text-xs text-cyan-400">
                    Peak PERCLOS:{" "}
                    {batchResult?.max_perclos != null
                      ? `${(batchResult.max_perclos * 100).toFixed(1)}%`
                      : simResult?.max_perclos != null
                      ? `${(simResult.max_perclos * 100).toFixed(1)}%`
                      : "--"}
                  </span>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={perclosChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="step" stroke="#94a3b8" fontSize={12} />
                      <YAxis domain={[0, 100]} unit="%" stroke="#94a3b8" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          borderColor: "#334155",
                          fontSize: "12px",
                        }}
                      />
                      <ReferenceLine y={80} stroke="#f43f5e" strokeDasharray="4 4" />
                      <Area
                        type="monotone"
                        dataKey="perclos_pct"
                        name="PERCLOS (%)"
                        stroke="#22d3ee"
                        fill="#06b6d4"
                        fillOpacity={0.2}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {batchResult && (
                  <div className="max-h-56 overflow-auto rounded-xl border border-slate-800 bg-[#090e18]">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="sticky top-0 border-b border-slate-800 bg-[#11192b] text-[11px] uppercase text-slate-400">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Filename</th>
                          <th className="px-3 py-2">Verdict</th>
                          <th className="px-3 py-2">P(closed)</th>
                          <th className="px-3 py-2 text-right">Brightness</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {batchResult.frames.map((fr) => (
                          <tr key={fr.index}>
                            <td className="px-3 py-1.5 text-slate-400">{fr.index}</td>
                            <td className="px-3 py-1.5 text-slate-200">{fr.filename}</td>
                            <td
                              className={`px-3 py-1.5 font-semibold ${
                                fr.is_closed ? "text-rose-400" : "text-emerald-400"
                              }`}
                            >
                              {fr.verdict}
                            </td>
                            <td className="px-3 py-1.5 text-slate-300">{(fr.prob_closed * 100).toFixed(1)}%</td>
                            <td className="px-3 py-1.5 text-right text-slate-400">{fr.brightness_mean}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BENCHMARK & ROBUSTNESS */}
        {activeTab === "benchmark" && (
          <div className="space-y-6">
            {/* Verified Held-Out KPI Cards */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">Held-Out Macro-F1</p>
                <p className="mt-1 font-mono text-xl font-bold text-cyan-400">
                  {testMetrics?.macro_f1 != null ? Number(testMetrics.macro_f1).toFixed(4) : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">6 unseen subjects</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">ROC-AUC</p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-400">
                  {testMetrics?.roc_auc != null ? Number(testMetrics.roc_auc).toFixed(4) : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">12,904 test crops</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">Calibration ECE</p>
                <p className="mt-1 font-mono text-xl font-bold text-sky-400">
                  {testMetrics?.ece != null ? Number(testMetrics.ece).toFixed(4) : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">T={health?.default_temperature}</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">ONNX Agreement</p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-400">
                  {onnxVal?.decision_agreement != null
                    ? `${(Number(onnxVal.decision_agreement) * 100).toFixed(2)}%`
                    : "--"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {onnxVal?.size_mb != null ? `${Number(onnxVal.size_mb).toFixed(2)} MB` : "ONNX"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                <p className="font-mono text-[10px] uppercase text-slate-400">Active Runtime</p>
                <p className="mt-1 font-mono text-sm font-bold text-slate-200">
                  {modelInfo?.model_file || "eye_state.onnx"}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {modelInfo?.available_checkpoints.length ?? 0} checkpoints
                </p>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Validation Model Comparison (validation_comparison.csv)
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={valCompData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="model" stroke="#94a3b8" fontSize={11} />
                      <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px" }}
                      />
                      <Legend />
                      <Bar dataKey="macro_f1" name="Macro-F1" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="recall_closed" name="Recall (Closed)" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="roc_auc" name="ROC-AUC" fill="#818cf8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
                <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                  Validation Macro-F1 Curves: TinyEyeNet vs MobileNetV3-Small
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={learningCurveData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="epoch" stroke="#94a3b8" fontSize={11} />
                      <YAxis domain={[0.7, 1.0]} stroke="#94a3b8" fontSize={11} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px" }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="tiny_cnn"
                        name="TinyEyeNet (43K)"
                        stroke="#22d3ee"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="mobilenet_v3_small"
                        name="MobileNetV3-Small (1.52M)"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Robustness Chart */}
            <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
              <h3 className="mb-4 font-mono text-xs uppercase tracking-wider text-slate-300">
                Synthetic Robustness Diagnostics on Held-Out Test (reports/robustness.csv)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={robustnessData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="condition" stroke="#94a3b8" fontSize={12} />
                    <YAxis domain={[0, 1]} stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: "12px" }}
                    />
                    <Legend />
                    <Bar dataKey="macro_f1" name="Macro-F1" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="recall_closed" name="Recall (Closed)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Verified CSV Inspector */}
            <div className="rounded-2xl border border-slate-800 bg-[#0d1320] p-5">
              <h3 className="mb-3 text-sm font-semibold text-white">
                Verified CSV Report Inspector (reports/*.csv — first 200 rows)
              </h3>
              <div className="mb-4 flex flex-wrap gap-2">
                {Object.keys(analytics?.csv_reports || {}).map((csvName) => (
                  <button
                    key={csvName}
                    type="button"
                    onClick={() => setSelectedCsv(csvName)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                      selectedCsv === csvName
                        ? "border-cyan-500/60 bg-cyan-500/15 text-cyan-300"
                        : "border-slate-800 bg-[#090e18] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                    }`}
                  >
                    {csvName}
                  </button>
                ))}
              </div>

              {activeCsvRows.length > 0 ? (
                <div className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-[#090e18]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="sticky top-0 border-b border-slate-800 bg-[#11192b] text-[11px] uppercase text-slate-400">
                      <tr>
                        {activeCsvColumns.map((col) => (
                          <th key={col} className="whitespace-nowrap px-3.5 py-2.5">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {activeCsvRows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-slate-800/30">
                          {activeCsvColumns.map((col) => (
                            <td key={col} className="whitespace-nowrap px-3.5 py-2 text-slate-300">
                              {row[col] === null || row[col] === undefined ? "-" : String(row[col])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="py-8 text-center font-mono text-xs text-slate-500">No CSV report data loaded.</p>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PLOTS & EVIDENCE */}
        {activeTab === "evidence" && (
          <div className="space-y-8">
            <section>
              <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-300">
                Evaluation Plots (assets/plots/ — {analytics?.plots.length ?? 0})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(analytics?.plots || []).map((plotName) => {
                  const url = `${API_BASE}/static/plots/${encodeURIComponent(plotName)}`;
                  return (
                    <div
                      key={plotName}
                      className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1320]"
                    >
                      <div className="border-b border-slate-800 px-4 py-2 font-mono text-xs text-slate-400">
                        {plotName}
                      </div>
                      <div className="bg-white p-2">
                        <img
                          src={url}
                          alt={plotName}
                          loading="lazy"
                          className="h-72 w-full cursor-zoom-in object-contain"
                          onClick={() => setLightboxImg({ src: url, title: plotName })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h3 className="mb-3 font-mono text-xs uppercase tracking-wider text-slate-300">
                Prediction Examples & High-Confidence Errors (assets/examples/ — {analytics?.examples.length ?? 0})
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(analytics?.examples || []).map((exName) => {
                  const url = `${API_BASE}/static/examples/${encodeURIComponent(exName)}`;
                  return (
                    <div
                      key={exName}
                      className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1320]"
                    >
                      <div className="border-b border-slate-800 px-4 py-2 font-mono text-xs text-slate-400">
                        {exName}
                      </div>
                      <div className="bg-white p-2">
                        <img
                          src={url}
                          alt={exName}
                          loading="lazy"
                          className="h-72 w-full cursor-zoom-in object-contain"
                          onClick={() => setLightboxImg({ src: url, title: exName })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl border border-slate-700 bg-[#0d1320]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
              <span className="font-mono text-xs text-slate-300">{lightboxImg.title}</span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[82vh] overflow-auto bg-[#080c14] p-3">
              <img
                src={lightboxImg.src}
                alt={lightboxImg.title}
                className="mx-auto max-h-[78vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
