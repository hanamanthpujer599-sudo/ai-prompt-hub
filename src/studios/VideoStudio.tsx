import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  Film,
  Upload,
  X,
} from "lucide-react";

interface VideoStudioProps {
  initialPrompt?: string;
  onConsumePrompt?: () => void;
  initialImage?: string;
  autoGenerate?: boolean;
  onConsumeImage?: () => void;
}

interface VideoScene {
  sceneNumber: number;
  durationSec: number;
  shotType: string;
  cameraMovement: string;
  visualDescription: string;
  voiceoverLine: string;
  paletteHex: string;
  accentHex: string;
}

interface StoryboardPackage {
  title: string;
  logline: string;
  masterVideoPrompt: string;
  musicCue: string;
  scenes: VideoScene[];
}

const VIDEO_STYLES = [
  "Cinematic Anamorphic",
  "Architectural Documentary",
  "Product Macro Reveal",
  "Mobile Social Reel",
];

export const VideoStudio: React.FC<VideoStudioProps> = ({
  initialPrompt,
  onConsumePrompt,
  initialImage,
  autoGenerate,
  onConsumeImage,
}) => {
  const [concept, setConcept] = useState(
    "A sleek titanium audio recorder emerging from obsidian shadows in a quiet creative studio at twilight"
  );
  const [style, setStyle] = useState(VIDEO_STYLES[0]);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [durationSec, setDurationSec] = useState(15);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [storyboard, setStoryboard] = useState<StoryboardPackage | null>(null);

  // Reference photo for 1-click People & Destination animation
  const [refPhotoSrc, setRefPhotoSrc] = useState<string | null>(null);
  const refImgRef = useRef<HTMLImageElement | null>(null);
  const [, setPhotoReadyTick] = useState(0);

  // Canvas motion preview state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isExportingWebm, setIsExportingWebm] = useState(false);
  const [copiedMaster, setCopiedMaster] = useState(false);

  const generateStoryboard = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);
    setIsPlaying(false);
    setCurrentTime(0);

    try {
      const res = await fetch("/api/video-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          concept: trimmed,
          style,
          aspectRatio,
          durationSec,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Video storyboard failed.");
      setStoryboard(data);
      setCurrentTime(0);
      setIsPlaying(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create storyboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialImage) {
      setRefPhotoSrc(initialImage);
    }
    if (initialPrompt) {
      setConcept(initialPrompt);
      onConsumePrompt?.();
    }
    if (autoGenerate) {
      const promptToUse = (initialPrompt || concept).trim();
      onConsumeImage?.();
      if (promptToUse) {
        void generateStoryboard(promptToUse);
      }
    } else if (initialImage) {
      onConsumeImage?.();
    }
  }, [initialImage, initialPrompt, autoGenerate]);

  useEffect(() => {
    if (!refPhotoSrc) {
      refImgRef.current = null;
      setPhotoReadyTick((t) => t + 1);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      refImgRef.current = img;
      setPhotoReadyTick((t) => t + 1);
    };
    img.src = refPhotoSrc;
  }, [refPhotoSrc]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRefPhotoSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const totalDuration = storyboard
    ? storyboard.scenes.reduce((acc, s) => acc + (s.durationSec || 3), 0)
    : durationSec;

  // Render current frame on HTML5 Canvas
  const drawFrame = (timeSec: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !storyboard || storyboard.scenes.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    let elapsed = 0;
    let activeScene = storyboard.scenes[0];
    let activeIdx = 0;
    let sceneProgress = 0;

    for (let i = 0; i < storyboard.scenes.length; i++) {
      const scene = storyboard.scenes[i];
      const dur = scene.durationSec || 3;
      if (timeSec <= elapsed + dur || i === storyboard.scenes.length - 1) {
        activeScene = scene;
        activeIdx = i;
        sceneProgress = Math.min(1, Math.max(0, (timeSec - elapsed) / dur));
        break;
      }
      elapsed += dur;
    }

    const bgHex = activeScene.paletteHex?.startsWith("#")
      ? activeScene.paletteHex
      : "#09090B";
    const accentHex = activeScene.accentHex?.startsWith("#")
      ? activeScene.accentHex
      : "#2563EB";

    const refImg = refImgRef.current;
    const hasPhoto = Boolean(refImg && refImg.complete && refImg.naturalWidth > 0);

    if (hasPhoto && refImg) {
      // Smooth Ken Burns zoom + pan on uploaded person/destination photo
      const kbScale =
        activeIdx % 2 === 0
          ? 1.0 + 0.14 * sceneProgress
          : 1.14 - 0.12 * sceneProgress;
      const panDir = activeIdx % 2 === 0 ? 1 : -1;

      const imgAspect = refImg.naturalWidth / refImg.naturalHeight;
      const canvasAspect = w / h;
      const baseW = imgAspect > canvasAspect ? h * imgAspect : w;
      const baseH = imgAspect > canvasAspect ? h : w / imgAspect;

      const drawW = baseW * kbScale;
      const drawH = baseH * kbScale;
      const maxShiftX = Math.max(0, (drawW - w) * 0.42);
      const panX = panDir * (sceneProgress - 0.5) * maxShiftX;
      const drawX = (w - drawW) / 2 + panX;
      const drawY = (h - drawH) / 2;

      ctx.fillStyle = "#09090B";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(refImg, drawX, drawY, drawW, drawH);

      // Subtle destination atmosphere tint
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = accentHex;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // Top & bottom cinematic scrims keeping portrait center clean
      const topScrim = ctx.createLinearGradient(0, 0, 0, h * 0.28);
      topScrim.addColorStop(0, "rgba(9, 9, 11, 0.78)");
      topScrim.addColorStop(1, "rgba(9, 9, 11, 0)");
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, w, h * 0.28);

      const botScrim = ctx.createLinearGradient(0, h * 0.52, 0, h);
      botScrim.addColorStop(0, "rgba(9, 9, 11, 0)");
      botScrim.addColorStop(1, "rgba(9, 9, 11, 0.90)");
      ctx.fillStyle = botScrim;
      ctx.fillRect(0, h * 0.52, w, h * 0.48);

      // Top metadata
      ctx.fillStyle = accentHex;
      ctx.font = "600 15px 'JetBrains Mono', monospace";
      ctx.fillText(
        `SCENE 0${activeScene.sceneNumber} · ${activeScene.shotType.toUpperCase()}`,
        32,
        42
      );
      ctx.fillStyle = "#E4E4E7";
      ctx.font = "400 13px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(activeScene.cameraMovement, 32, 64);

      // Concise scene direction above bottom subtitle
      ctx.fillStyle = "#D4D4D8";
      ctx.font = "500 14px 'Plus Jakarta Sans', sans-serif";
      const desc =
        activeScene.visualDescription.length > 78
          ? `${activeScene.visualDescription.slice(0, 75)}...`
          : activeScene.visualDescription;
      ctx.fillText(desc, 32, h - 78);
    } else {
      // Animated gradient backdrop
      const grad = ctx.createLinearGradient(
        0,
        0,
        w * (0.4 + 0.6 * sceneProgress),
        h
      );
      grad.addColorStop(0, "#09090B");
      grad.addColorStop(0.55, bgHex);
      grad.addColorStop(1, "#050507");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle kinetic light ring
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2;
      const radius = Math.min(w, h) * (0.22 + sceneProgress * 0.14);
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.44, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Scene header metadata
      ctx.fillStyle = accentHex;
      ctx.font = "600 16px 'JetBrains Mono', monospace";
      ctx.fillText(
        `SCENE 0${activeScene.sceneNumber} · ${activeScene.shotType.toUpperCase()}`,
        40,
        48
      );

      ctx.fillStyle = "#A1A1AA";
      ctx.font = "400 14px 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(activeScene.cameraMovement, 40, 74);

      // Visual description wrapped
      ctx.fillStyle = "#F4F4F5";
      ctx.font = "600 22px 'Bricolage Grotesque', sans-serif";
      const words = activeScene.visualDescription.split(" ");
      let line = "";
      let y = h * 0.42;
      const maxW = w - 80;
      for (const word of words) {
        const test = line + word + " ";
        if (ctx.measureText(test).width > maxW) {
          ctx.fillText(line.trim(), 40, y);
          line = word + " ";
          y += 30;
        } else {
          line = test;
        }
      }
      if (line.trim()) ctx.fillText(line.trim(), 40, y);
    }

    // Bottom subtitle / voiceover bar
    ctx.fillStyle = hasPhoto ? "rgba(9, 9, 11, 0.55)" : "rgba(9, 9, 11, 0.78)";
    ctx.fillRect(0, h - 62, w, 62);
    ctx.fillStyle = "#F4F4F5";
    ctx.font = "500 16px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      `"${activeScene.voiceoverLine.slice(0, 86)}${
        activeScene.voiceoverLine.length > 86 ? "..." : ""
      }"`,
      32,
      h - 26
    );

    // Progress bar at bottom edge
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, h - 4, w * Math.min(1, timeSec / totalDuration), 4);
  };

  useEffect(() => {
    drawFrame(currentTime);
  });

  useEffect(() => {
    if (!isPlaying || !storyboard) return;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, storyboard, totalDuration]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concept.trim() || loading) return;
    await generateStoryboard(concept);
  };

  const handleExportWebm = () => {
    const canvas = canvasRef.current;
    if (!canvas || !storyboard || isExportingWebm) return;

    if (typeof canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
      setError("WebM canvas recording is not supported by this browser.");
      return;
    }

    setIsExportingWebm(true);
    setCurrentTime(0);
    setIsPlaying(true);

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${storyboard.title.toLowerCase().replace(/\s+/g, "-") || "storyboard"}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      setIsExportingWebm(false);
      setIsPlaying(false);
    };

    recorder.start();
    setTimeout(() => {
      if (recorder.state === "recording") recorder.stop();
    }, Math.min(totalDuration, 20) * 1000);
  };

  const handleExportScript = () => {
    if (!storyboard) return;
    const blob = new Blob([JSON.stringify(storyboard, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${storyboard.title.toLowerCase().replace(/\s+/g, "-") || "storyboard"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const canvasDims =
    aspectRatio === "9:16"
      ? { w: 540, h: 960 }
      : aspectRatio === "1:1"
        ? { w: 720, h: 720 }
        : { w: 960, h: 540 };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Brief Form */}
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-4 space-y-5 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6"
      >
        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Reference Photo (Optional · People &amp; Destination)
          </label>
          <div className="mt-2 flex items-center gap-3 rounded-lg border border-white/10 bg-[#09090B] p-2.5">
            {refPhotoSrc ? (
              <>
                <img
                  src={refPhotoSrc}
                  alt="Video reference frame"
                  className="h-12 w-12 rounded-md object-cover shrink-0 border border-white/10"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-zinc-200 truncate">
                    Photo attached for motion
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    Ken Burns zoom + destination grade active
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRefPhotoSrc(null)}
                  aria-label="Remove reference photo"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-zinc-400 cursor-pointer hover:bg-white/5 hover:text-white shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <label className="flex w-full min-h-[38px] items-center justify-center gap-2 rounded-md border border-dashed border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:border-blue-500/40 hover:text-white">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photo to Animate</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Storyboard Templates
          </label>
          <div className="mt-2 grid grid-cols-1 gap-1.5">
            {[
              {
                label: "People & Destination Reel (15s · 9:16)",
                text: "Travel portrait reel at golden hour Parisian terrace overlooking the Eiffel Tower, smooth cinematic push-in and warm sunlit bokeh",
                style: "Mobile Social Reel",
                ar: "9:16",
                dur: 15,
              },
              {
                label: "Product Teaser (15s · 16:9)",
                text: "A sleek titanium audio recorder emerging from obsidian shadows in a quiet creative studio at twilight",
                style: "Product Macro Reveal",
                ar: "16:9",
                dur: 15,
              },
              {
                label: "Architecture Doc (20s · 16:9)",
                text: "A contemplative architectural film exploring a cantilevered glass conservatory above misty cliffs at blue hour",
                style: "Architectural Documentary",
                ar: "16:9",
                dur: 20,
              },
              {
                label: "Mobile Social Reel (12s · 9:16)",
                text: "Fast-paced creator workflow reel showing prompt drafting, live color grading, and crisp final export",
                style: "Mobile Social Reel",
                ar: "9:16",
                dur: 12,
              },
            ].map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setConcept(tpl.text);
                  setStyle(tpl.style);
                  setAspectRatio(tpl.ar);
                  setDurationSec(tpl.dur);
                }}
                className="rounded-lg border border-white/10 bg-[#09090B] px-3 py-2 text-left text-xs text-zinc-300 cursor-pointer hover:border-blue-500/40 hover:text-white transition-colors"
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="vid-concept"
            className="block text-xs font-medium text-zinc-400"
          >
            Video Concept
          </label>
          <textarea
            id="vid-concept"
            rows={4}
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="Describe story arc, subject, setting, and tone..."
            className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Visual Direction
          </label>
          <div className="mt-2 grid grid-cols-1 gap-2">
            {VIDEO_STYLES.map((vs) => (
              <button
                key={vs}
                type="button"
                onClick={() => setStyle(vs)}
                className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-left text-xs font-medium cursor-pointer transition-colors ${
                  style === vs
                    ? "border-blue-500 bg-blue-600/15 text-blue-200"
                    : "border-white/10 bg-[#09090B] text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {vs}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Aspect Ratio
            </label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
            >
              <option value="16:9">16:9 Widescreen</option>
              <option value="9:16">9:16 Vertical</option>
              <option value="1:1">1:1 Square</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Duration
            </label>
            <select
              value={durationSec}
              onChange={(e) => setDurationSec(Number(e.target.value))}
              className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
            >
              <option value={12}>12 seconds</option>
              <option value={15}>15 seconds</option>
              <option value={20}>20 seconds</option>
            </select>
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
          disabled={!concept.trim() || loading}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-40 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Directing Storyboard...</span>
            </>
          ) : (
            <span>Generate Video Storyboard</span>
          )}
        </button>
      </form>

      {/* Right Preview Player & Scene Breakdown */}
      <div className="lg:col-span-8 space-y-6">
        {storyboard ? (
          <>
            <div className="rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-zinc-100">
                    {storyboard.title}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    {storyboard.logline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExportScript}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/5"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Script JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportWebm}
                    disabled={isExportingWebm}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>
                      {isExportingWebm ? "Recording WebM..." : "Export WebM"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-white/10 bg-[#09090B] flex justify-center">
                <canvas
                  ref={canvasRef}
                  width={canvasDims.w}
                  height={canvasDims.h}
                  className="max-h-[420px] w-auto max-w-full"
                />
              </div>

              {/* Player Transport */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-white/15"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        <span>Play Preview</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentTime(0);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:bg-white/5"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
                </span>
              </div>
            </div>

            {/* Scene Timeline Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {storyboard.scenes.map((scene) => (
                <div
                  key={scene.sceneNumber}
                  className="rounded-xl border border-white/10 bg-[#111115] p-4"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span className="font-mono text-blue-400 tabular-nums">
                      Scene 0{scene.sceneNumber} · {scene.durationSec}s
                    </span>
                    <span>{scene.shotType}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-zinc-100">
                    {scene.visualDescription}
                  </p>
                  <p className="mt-2 text-xs text-zinc-400">
                    Camera: {scene.cameraMovement}
                  </p>
                  <p className="mt-2 border-t border-white/10 pt-2 text-xs italic text-zinc-300">
                    “{scene.voiceoverLine}”
                  </p>
                </div>
              ))}
            </div>

            {/* Master Video Prompt */}
            <div className="rounded-xl border border-white/10 bg-[#111115] p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-zinc-200">
                  Master Generation Prompt · Music Cue: {storyboard.musicCue}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(
                      storyboard.masterVideoPrompt
                    );
                    setCopiedMaster(true);
                    setTimeout(() => setCopiedMaster(false), 1600);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-blue-400 cursor-pointer hover:text-blue-300"
                >
                  {copiedMaster ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedMaster ? "Copied" : "Copy Prompt"}</span>
                </button>
              </div>
              <p className="font-mono text-xs leading-relaxed text-zinc-300">
                {storyboard.masterVideoPrompt}
              </p>
            </div>
          </>
        ) : (
          <div className="flex min-h-[460px] flex-col items-center justify-center rounded-xl border border-white/10 bg-[#111115] p-8 text-center">
            <Film className="h-8 w-8 text-zinc-600 mb-3" />
            <h3 className="font-display text-lg font-semibold text-zinc-200">
              AI Video Storyboard &amp; Motion Preview
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-zinc-400">
              Generate a scene-by-scene shot breakdown, voiceover script, and
              exportable WebM storyboard animation directly in your browser.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
