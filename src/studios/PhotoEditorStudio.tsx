import React, { useEffect, useRef, useState } from "react";
import {
  Upload,
  Download,
  RotateCcw,
  Loader2,
  AlertCircle,
  Sparkles,
  MapPin,
  Film,
  Copy,
  Check,
} from "lucide-react";
import { SAMPLE_PHOTO_IMAGE } from "../data/prompts";

interface PhotoEditorStudioProps {
  initialPrompt?: string;
  onConsumePrompt?: () => void;
  onCreateVideoFromPhoto?: (photoDataUrl: string, videoPrompt: string) => void;
}

interface Adjustments {
  brightness: number;
  contrast: number;
  saturate: number;
  warmth: number;
  vignette: number;
  sharpen: number;
}

interface VisionAnalysis {
  critique: string;
  suggestedCaption: string;
  altText: string;
  presetName: string;
  adjustments: Adjustments;
}

interface DestinationResult {
  destinationTitle: string;
  subjectSummary: string;
  readyPhotoPrompt: string;
  readyVideoPrompt: string;
  atmosphereHex: string;
  captionOverlay: string;
  adjustments: Adjustments;
}

const DEFAULT_ADJ: Adjustments = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  warmth: 0,
  vignette: 12,
  sharpen: 0,
};

const PRESETS: Array<{ name: string; adj: Adjustments }> = [
  { name: "Original", adj: DEFAULT_ADJ },
  {
    name: "Nordic Dusk",
    adj: {
      brightness: 98,
      contrast: 118,
      saturate: 84,
      warmth: -14,
      vignette: 28,
      sharpen: 20,
    },
  },
  {
    name: "Warm 35mm",
    adj: {
      brightness: 104,
      contrast: 112,
      saturate: 114,
      warmth: 20,
      vignette: 22,
      sharpen: 10,
    },
  },
  {
    name: "Monochrome",
    adj: {
      brightness: 102,
      contrast: 132,
      saturate: 0,
      warmth: 0,
      vignette: 34,
      sharpen: 25,
    },
  },
];

const DESTINATION_PRESETS = [
  {
    label: "Paris Golden Hour",
    prompt:
      "Golden hour Parisian cafe terrace overlooking the Eiffel Tower with warm sunset rim light",
  },
  {
    label: "Tokyo Rain Neon",
    prompt:
      "Rainy Shibuya Tokyo street at night with glowing neon reflections and cinematic bokeh",
  },
  {
    label: "Santorini Sunset",
    prompt:
      "Santorini cliffside whitewashed terrace overlooking the Aegean Sea at golden sunset",
  },
  {
    label: "Swiss Alps Snow",
    prompt:
      "Snowy Swiss Alps alpine ridge at crisp morning sunrise with panoramic mountain peaks",
  },
  {
    label: "Dubai Twilight",
    prompt:
      "Dubai Marina luxury skyline waterfront at blue hour twilight with warm golden lights",
  },
  {
    label: "Studio Pro Portrait",
    prompt:
      "Minimalist luxury editorial studio portrait with soft key lighting and clean backdrop",
  },
];

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export const PhotoEditorStudio: React.FC<PhotoEditorStudioProps> = ({
  initialPrompt,
  onConsumePrompt,
  onCreateVideoFromPhoto,
}) => {
  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_PHOTO_IMAGE);
  const [adj, setAdj] = useState<Adjustments>(DEFAULT_ADJ);
  const [goal, setGoal] = useState(
    "Balanced editorial enhancement with crisp architectural contrast"
  );
  const [destinationPrompt, setDestinationPrompt] = useState(
    DESTINATION_PRESETS[0].prompt
  );
  const [analyzing, setAnalyzing] = useState(false);
  const [transformingDest, setTransformingDest] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<VisionAnalysis | null>(null);
  const [destResult, setDestResult] = useState<DestinationResult | null>(null);
  const [atmosphereHex, setAtmosphereHex] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (initialPrompt) {
      setGoal(initialPrompt);
      setDestinationPrompt(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const maxW = 1200;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Filter pipeline
    const sepia = adj.warmth > 0 ? adj.warmth * 0.6 : 0;
    const hueRotate = adj.warmth < 0 ? adj.warmth * 0.45 : 0;
    const extraContrast = adj.contrast + adj.sharpen * 0.18;

    ctx.filter = `brightness(${adj.brightness}%) contrast(${extraContrast}%) saturate(${adj.saturate}%) sepia(${sepia}%) hue-rotate(${hueRotate}deg)`;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.filter = "none";

    // Optional cool tint for negative warmth
    if (adj.warmth < 0) {
      ctx.fillStyle = `rgba(37, 99, 235, ${Math.min(0.18, Math.abs(adj.warmth) / 220)})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Destination ambient light tint when destination mode is active
    if (atmosphereHex) {
      const rgb = hexToRgb(atmosphereHex);
      if (rgb) {
        ctx.save();
        ctx.globalCompositeOperation = "soft-light";
        const atmosGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        atmosGrad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.34)`);
        atmosGrad.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.12)`);
        ctx.fillStyle = atmosGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    }

    // Vignette overlay
    if (adj.vignette > 0) {
      const r = Math.max(canvas.width, canvas.height) * 0.72;
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        r * 0.35,
        canvas.width / 2,
        canvas.height / 2,
        r
      );
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, `rgba(0,0,0,${adj.vignette / 100})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImgRef.current = img;
      renderCanvas();
    };
    img.src = imageSrc;
  }, [imageSrc]);

  useEffect(() => {
    renderCanvas();
  }, [adj, atmosphereHex]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageSrc(reader.result);
        setAnalysis(null);
        setDestResult(null);
        setAtmosphereHex(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const getCleanSourceBase64 = (): string | null => {
    const img = loadedImgRef.current;
    if (!img) return null;
    const offscreen = document.createElement("canvas");
    const maxW = 840;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    offscreen.width = Math.round(img.naturalWidth * scale);
    offscreen.height = Math.round(img.naturalHeight * scale);
    const octx = offscreen.getContext("2d");
    if (!octx) return null;
    octx.drawImage(img, 0, 0, offscreen.width, offscreen.height);
    const dataUrl = offscreen.toDataURL("image/jpeg", 0.85);
    return dataUrl.split(",")[1] || null;
  };

  const handleDestinationTransform = async (overridePrompt?: string) => {
    const promptToUse = (overridePrompt ?? destinationPrompt).trim();
    if (!promptToUse || transformingDest) return;
    if (overridePrompt) setDestinationPrompt(overridePrompt);

    const base64 = getCleanSourceBase64();
    if (!base64) return;

    setTransformingDest(true);
    setError(null);

    try {
      const res = await fetch("/api/photo-destination", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: "image/jpeg",
          destinationPrompt: promptToUse,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Destination transform failed.");

      setDestResult(data);
      if (data.adjustments) {
        setAdj(data.adjustments);
      }
      if (data.atmosphereHex) {
        setAtmosphereHex(data.atmosphereHex);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to apply destination transform."
      );
    } finally {
      setTransformingDest(false);
    }
  };

  const handleOneClickVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onCreateVideoFromPhoto) return;
    const photoDataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const videoBrief =
      destResult?.readyVideoPrompt ||
      `Cinematic 15-second travel portrait video animating this subject at ${destinationPrompt || goal}`;
    onCreateVideoFromPhoto(photoDataUrl, videoBrief);
  };

  const handleAiAnalyze = async () => {
    const canvas = canvasRef.current;
    if (!canvas || analyzing) return;
    setAnalyzing(true);
    setError(null);

    try {
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      const base64 = dataUrl.split(",")[1];

      const res = await fetch("/api/photo-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: "image/jpeg",
          goal,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Photo analysis failed.");
      setAnalysis(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to analyze photo."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `ai-prompt-hub-edited-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const sliders: Array<{
    key: keyof Adjustments;
    label: string;
    min: number;
    max: number;
  }> = [
    { key: "brightness", label: "Exposure / Brightness", min: 50, max: 160 },
    { key: "contrast", label: "Contrast", min: 50, max: 170 },
    { key: "saturate", label: "Saturation", min: 0, max: 180 },
    { key: "warmth", label: "Temperature (Cool / Warm)", min: -40, max: 40 },
    { key: "vignette", label: "Vignette", min: 0, max: 80 },
    { key: "sharpen", label: "Clarity", min: 0, max: 100 },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Canvas Preview */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-xl border border-white/10 bg-[#111115] p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/10">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleUpload}
                className="sr-only"
              />
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdj(DEFAULT_ADJ);
                  setAtmosphereHex(null);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:bg-white/5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PNG</span>
              </button>
              {onCreateVideoFromPhoto && (
                <button
                  type="button"
                  onClick={handleOneClickVideo}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500 whitespace-nowrap shrink-0"
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>1-Click Video</span>
                </button>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#09090B] flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="max-h-[460px] w-auto max-w-full"
            />
          </div>

          {/* Preset Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  setAdj(preset.adj);
                  setAtmosphereHex(null);
                }}
                className="min-h-[36px] rounded-lg border border-white/10 bg-[#09090B] px-3 py-1 text-xs font-medium text-zinc-300 cursor-pointer hover:border-blue-500/50 hover:text-white"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: 1-Click Destination + Sliders + AI Vision Critique */}
      <div className="lg:col-span-5 space-y-5">
        <div className="rounded-xl border border-blue-500/25 bg-[#111115] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                <MapPin className="h-4 w-4 text-blue-400" />
                <span>1-Click People &amp; Destination Studio</span>
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Upload a person photo, pick any destination, apply look in one click, or animate into a travel video.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {DESTINATION_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                disabled={transformingDest}
                onClick={() => handleDestinationTransform(preset.prompt)}
                className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                  destinationPrompt === preset.prompt && destResult
                    ? "border-blue-500 bg-blue-600/15 text-blue-200"
                    : "border-white/10 bg-[#09090B] text-zinc-300 hover:border-blue-500/40 hover:text-white"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={destinationPrompt}
            onChange={(e) => setDestinationPrompt(e.target.value)}
            placeholder="Custom destination (e.g., Amalfi Coast yacht at sunset)..."
            className="w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleDestinationTransform()}
              disabled={transformingDest || !destinationPrompt.trim()}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-40"
            >
              {transformingDest ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Transforming...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Apply Destination</span>
                </>
              )}
            </button>

            {onCreateVideoFromPhoto && (
              <button
                type="button"
                onClick={handleOneClickVideo}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-blue-500/40 bg-blue-600/15 px-3.5 py-2 text-xs font-semibold text-blue-200 cursor-pointer hover:bg-blue-600 hover:text-white transition-colors"
              >
                <Film className="h-4 w-4" />
                <span>Generate Video</span>
              </button>
            )}
          </div>

          {destResult && (
            <div className="space-y-3 border-t border-white/10 pt-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-blue-300">
                  {destResult.destinationTitle}
                </span>
                <span className="text-zinc-400 truncate">
                  {destResult.captionOverlay}
                </span>
              </div>
              <p className="text-zinc-300 leading-relaxed">
                {destResult.subjectSummary}
              </p>

              <div className="rounded-lg bg-[#09090B] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Destination Photo Prompt</span>
                  <button
                    type="button"
                    onClick={() => copyText("photo", destResult.readyPhotoPrompt)}
                    className="inline-flex items-center gap-1 text-blue-400 cursor-pointer hover:text-blue-300"
                  >
                    {copiedKey === "photo" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedKey === "photo" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-zinc-200">
                  {destResult.readyPhotoPrompt}
                </p>
              </div>

              <div className="rounded-lg bg-[#09090B] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-500">Destination Video Prompt</span>
                  <button
                    type="button"
                    onClick={() => copyText("video", destResult.readyVideoPrompt)}
                    className="inline-flex items-center gap-1 text-blue-400 cursor-pointer hover:text-blue-300"
                  >
                    {copiedKey === "video" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedKey === "video" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-zinc-200">
                  {destResult.readyVideoPrompt}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111115] p-5 space-y-4">
          <h2 className="text-sm font-semibold text-zinc-100">
            Color &amp; Tone Adjustments
          </h2>

          {sliders.map((s) => (
            <div key={s.key}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-zinc-400">{s.label}</span>
                <span className="font-mono text-zinc-200 tabular-nums">
                  {adj[s.key]}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                value={adj[s.key]}
                onChange={(e) =>
                  setAdj((prev) => ({
                    ...prev,
                    [s.key]: Number(e.target.value),
                  }))
                }
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111115] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-zinc-100">
            Gemini Vision Critique &amp; Auto-Grade
          </h2>
          <input
            type="text"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            placeholder="Desired aesthetic goal..."
            className="w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleAiAnalyze}
            disabled={analyzing}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-white/10 disabled:opacity-40"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing Photo...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Analyze &amp; Recommend Grade</span>
              </>
            )}
          </button>

          {analysis && (
            <div className="mt-3 space-y-3 border-t border-white/10 pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-blue-400">
                  Preset: {analysis.presetName}
                </span>
                <button
                  type="button"
                  onClick={() => setAdj(analysis.adjustments)}
                  className="rounded-md bg-blue-600/20 px-2.5 py-1 font-semibold text-blue-300 cursor-pointer hover:bg-blue-600 hover:text-white transition-colors"
                >
                  Apply AI Grade
                </button>
              </div>
              <p className="text-zinc-300 leading-relaxed">{analysis.critique}</p>
              <div className="rounded-lg bg-[#09090B] p-3">
                <p className="text-zinc-500">Suggested Caption</p>
                <p className="mt-1 text-zinc-200">{analysis.suggestedCaption}</p>
              </div>
              <div className="rounded-lg bg-[#09090B] p-3">
                <p className="text-zinc-500">Accessible Alt Text</p>
                <p className="mt-1 text-zinc-300">{analysis.altText}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
