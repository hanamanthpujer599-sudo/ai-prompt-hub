import React, { useEffect, useState } from "react";
import {
  Download,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";

interface ImageStudioProps {
  initialPrompt?: string;
  onConsumePrompt?: () => void;
}

interface SvgResult {
  mode: "svg";
  width: number;
  height: number;
  title: string;
  svgMarkup: string;
  enhancedPrompt: string;
  artDirectionNotes: string;
  colorPalette: string[];
}

interface PromptResult {
  mode: "prompt";
  enhancedPrompt: string;
  negativePrompt: string;
  cameraAndLens: string;
  lightingSetup: string;
  colorPalette: string[];
  variations: string[];
}

const STYLES = [
  "Geometric Futuristic",
  "Swiss Bauhaus",
  "Editorial Minimalist",
  "Isometric Technical",
  "Atmospheric Horizon",
];

const ASPECT_RATIOS = ["1:1", "16:9", "4:3", "9:16"];

function sanitizeSvg(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "");
}

export const ImageStudio: React.FC<ImageStudioProps> = ({
  initialPrompt,
  onConsumePrompt,
}) => {
  const [mode, setMode] = useState<"svg" | "prompt">("svg");
  const [prompt, setPrompt] = useState(
    "Minimalist futuristic obsidian monoliths and a glowing cobalt prism above a dark horizon grid"
  );
  const [style, setStyle] = useState(STYLES[0]);
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [svgResult, setSvgResult] = useState<SvgResult | null>(null);
  const [promptResult, setPromptResult] = useState<PromptResult | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    if (initialPrompt) {
      setPrompt(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/image-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, aspectRatio, mode }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Image generation failed.");
      }

      if (mode === "svg") {
        setSvgResult({
          ...data,
          svgMarkup: sanitizeSvg(data.svgMarkup || ""),
        });
      } else {
        setPromptResult(data);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate visual."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleDownloadSvg = () => {
    if (!svgResult?.svgMarkup) return;
    const blob = new Blob([svgResult.svgMarkup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${svgResult.title.toLowerCase().replace(/\s+/g, "-") || "artwork"}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPng = () => {
    if (!svgResult?.svgMarkup) return;
    const svgBlob = new Blob([svgResult.svgMarkup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = svgResult.width || 1024;
      canvas.height = svgResult.height || 1024;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((pngBlob) => {
          if (!pngBlob) return;
          const pngUrl = URL.createObjectURL(pngBlob);
          const a = document.createElement("a");
          a.href = pngUrl;
          a.download = `${svgResult.title.toLowerCase().replace(/\s+/g, "-") || "artwork"}.png`;
          a.click();
          URL.revokeObjectURL(pngUrl);
        }, "image/png");
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Controls */}
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 space-y-5 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6"
      >
        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Studio Mode
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2 rounded-lg bg-[#09090B] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setMode("svg")}
              className={`min-h-[38px] rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                mode === "svg"
                  ? "bg-blue-600 text-white"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              Vector Artwork (SVG/PNG)
            </button>
            <button
              type="button"
              onClick={() => setMode("prompt")}
              className={`min-h-[38px] rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                mode === "prompt"
                  ? "bg-blue-600 text-white"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              Prompt Architect
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Starter Templates
          </label>
          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {[
              {
                label: "Obsidian Prism",
                text: "Minimalist futuristic obsidian monoliths and a glowing cobalt prism above a dark horizon grid",
                style: "Geometric Futuristic",
              },
              {
                label: "Bauhaus Poster",
                text: "Swiss modernist exhibition artwork with bold interlocking cobalt, warm amber, and slate geometric arcs",
                style: "Swiss Bauhaus",
              },
              {
                label: "Orbital Horizon",
                text: "High-altitude orbital view looking down at a curved dark planet illuminated by a thin electric blue arc",
                style: "Atmospheric Horizon",
              },
            ].map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setPrompt(tpl.text);
                  setStyle(tpl.style);
                }}
                className="rounded-lg border border-white/10 bg-[#09090B] px-2.5 py-2 text-left text-xs text-zinc-300 cursor-pointer hover:border-blue-500/40 hover:text-white transition-colors"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="img-prompt"
            className="block text-xs font-medium text-zinc-400"
          >
            Visual Concept
          </label>
          <textarea
            id="img-prompt"
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe subject, lighting, mood, and composition..."
            className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Aesthetic Style
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {STYLES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStyle(s)}
                className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  style === s
                    ? "border-blue-500 bg-blue-600/15 text-blue-200"
                    : "border-white/10 bg-[#09090B] text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Aspect Ratio
          </label>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {ASPECT_RATIOS.map((ar) => (
              <button
                key={ar}
                type="button"
                onClick={() => setAspectRatio(ar)}
                className={`min-h-[38px] rounded-lg border font-mono text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                  aspectRatio === ar
                    ? "border-blue-500 bg-blue-600/15 text-blue-200"
                    : "border-white/10 bg-[#09090B] text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {ar}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!prompt.trim() || loading}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-40 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <span>
              {mode === "svg"
                ? "Generate Vector Artwork"
                : "Architect Image Prompt"}
            </span>
          )}
        </button>
      </form>

      {/* Right Canvas / Prompt Output */}
      <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6">
        {mode === "svg" ? (
          svgResult ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-zinc-100">
                    {svgResult.title}
                  </h2>
                  <p className="font-mono text-xs text-zinc-500 tabular-nums">
                    {svgResult.width} × {svgResult.height} px · Vector + PNG
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>SVG</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PNG</span>
                  </button>
                </div>
              </div>

              <div
                className="overflow-hidden rounded-xl border border-white/10 bg-[#09090B] flex items-center justify-center max-h-[460px]"
                dangerouslySetInnerHTML={{ __html: svgResult.svgMarkup }}
              />

              <div className="space-y-3 border-t border-white/10 pt-4">
                <p className="text-xs leading-relaxed text-zinc-400">
                  {svgResult.artDirectionNotes}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {svgResult.colorPalette?.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => handleCopy(hex)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-[#09090B] px-2.5 py-1 font-mono text-xs text-zinc-300 cursor-pointer hover:border-white/25"
                    >
                      <span
                        className="h-3 w-3 rounded-sm"
                        style={{ backgroundColor: hex }}
                      />
                      <span>{copiedText === hex ? "Copied" : hex}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center px-6">
              <ImageIcon className="h-8 w-8 text-zinc-600 mb-3" />
              <h3 className="font-display text-lg font-semibold text-zinc-200">
                Vector Art Canvas Ready
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-zinc-400">
                Enter a visual concept and click Generate Vector Artwork to
                create scalable SVG illustrations exportable as crisp PNGs.
              </p>
            </div>
          )
        ) : promptResult ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-zinc-100">
                Engineered Visual Prompt
              </h2>
              <button
                type="button"
                onClick={() => handleCopy(promptResult.enhancedPrompt)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/5"
              >
                {copiedText === promptResult.enhancedPrompt ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>
                  {copiedText === promptResult.enhancedPrompt
                    ? "Copied"
                    : "Copy Prompt"}
                </span>
              </button>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-zinc-200">
              {promptResult.enhancedPrompt}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
                <p className="text-xs font-medium text-blue-400">
                  Camera &amp; Lens
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                  {promptResult.cameraAndLens}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
                <p className="text-xs font-medium text-blue-400">
                  Lighting Setup
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                  {promptResult.lightingSetup}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#09090B] p-4">
              <p className="text-xs font-medium text-zinc-400">
                Negative Prompt Exclusions
              </p>
              <p className="mt-1.5 font-mono text-xs text-zinc-400">
                {promptResult.negativePrompt}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-400 mb-2">
                Prompt Variations
              </p>
              <div className="space-y-2">
                {promptResult.variations?.map((v, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-lg border border-white/10 bg-[#09090B] p-3 text-xs text-zinc-300"
                  >
                    <span>{v}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(v)}
                      className="shrink-0 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                    >
                      {copiedText === v ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[420px] flex-col items-center justify-center text-center px-6">
            <ImageIcon className="h-8 w-8 text-zinc-600 mb-3" />
            <h3 className="font-display text-lg font-semibold text-zinc-200">
              Visual Prompt Architect Ready
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">
              Turn rough concepts into camera-specific, lighting-calibrated
              image prompts with negative prompt exclusions and variations.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
