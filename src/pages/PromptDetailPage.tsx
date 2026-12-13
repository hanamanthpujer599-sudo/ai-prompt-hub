import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Loader2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { CURATED_PROMPTS, PROMPT_CATEGORY_PAGES } from "../data/prompts";
import { StudioThumbnail } from "../components/StudioThumbnail";
import { PageId, PromptCategorySlug, PromptItem } from "../types";

interface PromptDetailPageProps {
  promptId: string;
  onNavigate: (
    page: PageId,
    categorySlug?: PromptCategorySlug,
    promptDetailId?: string
  ) => void;
  onLaunchPrompt: (item: PromptItem) => void;
}

const CUSTOM_KEY = "ai_prompt_hub_custom_prompts_v1";
const SAVED_KEY = "ai_prompt_hub_saved_ids_v1";

function extractVariables(template: string): string[] {
  const matches = template.match(/\[([^\]]+)\]/g) || [];
  const unique: string[] = [];
  for (const m of matches) {
    const inner = m.slice(1, -1).trim();
    if (inner && !unique.includes(inner)) {
      unique.push(inner);
    }
  }
  return unique;
}

export const PromptDetailPage: React.FC<PromptDetailPageProps> = ({
  promptId,
  onNavigate,
  onLaunchPrompt,
}) => {
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const allPrompts = useMemo(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      const custom = raw ? (JSON.parse(raw) as PromptItem[]) : [];
      return [...custom, ...CURATED_PROMPTS];
    } catch {
      return CURATED_PROMPTS;
    }
  }, []);

  const item = allPrompts.find((p) => p.id === promptId);

  const variables = useMemo(
    () => (item ? extractVariables(item.prompt) : []),
    [item]
  );

  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [customEditor, setCustomEditor] = useState("");
  const [copied, setCopied] = useState(false);

  const [optimizing, setOptimizing] = useState(false);
  const [optimizeError, setOptimizeError] = useState<string | null>(null);
  const [optimizedTips, setOptimizedTips] = useState<string | null>(null);

  useEffect(() => {
    setVarValues({});
    setOptimizedTips(null);
    setOptimizeError(null);
    if (item) {
      setCustomEditor(item.prompt);
    }
  }, [item]);

  const assembledPrompt = useMemo(() => {
    let text = customEditor;
    for (const key of variables) {
      const val = varValues[key]?.trim();
      if (val) {
        text = text.split(`[${key}]`).join(val);
      }
    }
    return text;
  }, [customEditor, variables, varValues]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  if (!item) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-zinc-100">
          Prompt not found
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          The requested prompt template could not be located.
        </p>
        <button
          type="button"
          onClick={() => onNavigate("library", "all")}
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white cursor-pointer hover:bg-blue-500"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Prompt Library</span>
        </button>
      </div>
    );
  }

  const categoryMeta = PROMPT_CATEGORY_PAGES.find(
    (c) => c.category === item.category
  );
  const isSaved = savedIds.includes(item.id);
  const related = allPrompts
    .filter((p) => p.category === item.category && p.id !== item.id)
    .slice(0, 3);

  const toggleSave = () => {
    setSavedIds((prev) =>
      prev.includes(item.id)
        ? prev.filter((x) => x !== item.id)
        : [...prev, item.id]
    );
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(assembledPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleOptimize = async () => {
    if (optimizing) return;
    setOptimizing(true);
    setOptimizeError(null);
    try {
      const res = await fetch("/api/prompt-enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: assembledPrompt,
          category: item.category,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Optimization failed.");
      if (data.enhancedPrompt) {
        setCustomEditor(data.enhancedPrompt);
        setOptimizedTips(data.usageTips || null);
      }
    } catch (err) {
      setOptimizeError(
        err instanceof Error ? err.message : "Failed to optimize prompt."
      );
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-zinc-400"
      >
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="hover:text-white cursor-pointer"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate("library", "all")}
          className="hover:text-white cursor-pointer"
        >
          Prompt Library
        </button>
        {categoryMeta && (
          <>
            <span aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigate("library", categoryMeta.slug)}
              className="hover:text-white cursor-pointer"
            >
              {categoryMeta.category}
            </button>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-zinc-200 truncate max-w-[240px]">
          {item.title}
        </span>
      </nav>

      {/* Visual Thumbnail Header */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#111115]">
        <StudioThumbnail
          variant={item.targetTool}
          label={item.title}
          className="h-32 sm:h-40 w-full"
        />
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-medium text-blue-400 font-mono tabular-nums">
            {item.category}
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span className="capitalize">{item.length} prompt</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span className="capitalize">Target: {item.targetTool} Studio</span>
          </p>
          <h1 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl text-balance">
            {item.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            {item.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleSave}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
              isSaved
                ? "border-blue-500/50 bg-blue-600/15 text-blue-300"
                : "border-white/15 bg-[#111115] text-zinc-300 hover:bg-white/5"
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              fill={isSaved ? "currentColor" : "none"}
            />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onLaunchPrompt({ ...item, prompt: assembledPrompt })
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500"
          >
            <span className="capitalize">Open in {item.targetTool} Studio</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Detail Workspace */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Variable Inputs */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-xl border border-white/10 bg-[#111115] p-5">
            <h2 className="font-display text-base font-semibold text-zinc-100">
              Fill Template Variables
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Replace bracketed placeholders below before copying or launching
              in the studio.
            </p>

            {variables.length > 0 ? (
              <div className="mt-4 space-y-4">
                {variables.map((v) => (
                  <div key={v}>
                    <label className="block font-mono text-xs text-blue-300 mb-1.5">
                      [{v}]
                    </label>
                    <input
                      type="text"
                      value={varValues[v] || ""}
                      onChange={(e) =>
                        setVarValues((prev) => ({
                          ...prev,
                          [v]: e.target.value,
                        }))
                      }
                      placeholder={`Enter ${v.toLowerCase()}...`}
                      className="w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-white/10 bg-[#09090B] p-3.5 text-xs text-zinc-400">
                This prompt has no bracketed placeholders—edit the text directly
                on the right or optimize it with Gemini.
              </p>
            )}
          </div>

          {categoryMeta && (
            <div className="rounded-xl border border-white/10 bg-[#111115] p-5">
              <p className="text-xs font-semibold text-zinc-200">
                {categoryMeta.category} Best Practice
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                {categoryMeta.tip}
              </p>
            </div>
          )}
        </div>

        {/* Right: Editable Prompt Preview & AI Optimizer */}
        <div className="lg:col-span-7 space-y-4 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-zinc-100">
              Live Prompt Preview
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOptimize}
                disabled={optimizing}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/5 disabled:opacity-50"
              >
                {optimizing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                )}
                <span>{optimizing ? "Optimizing..." : "Optimize with AI"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-white/15"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy Prompt"}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={10}
            value={assembledPrompt}
            onChange={(e) => setCustomEditor(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-zinc-200 focus:border-blue-500 focus:outline-none"
          />

          {optimizeError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
              <span>{optimizeError}</span>
            </div>
          )}

          {optimizedTips && (
            <div className="rounded-lg border border-blue-500/30 bg-blue-950/20 p-3.5 text-xs leading-relaxed text-blue-200">
              <strong className="font-semibold">Optimization Notes:</strong>{" "}
              {optimizedTips}
            </div>
          )}
        </div>
      </div>

      {/* Related Prompts in Category */}
      {related.length > 0 && (
        <div className="mt-12 border-t border-white/10 pt-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-lg font-semibold text-zinc-100">
              More in {item.category}
            </h2>
            {categoryMeta && (
              <button
                type="button"
                onClick={() => onNavigate("library", categoryMeta.slug)}
                className="text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                View all {item.category} prompts
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() =>
                  onNavigate("prompt-detail", categoryMeta?.slug, rel.id)
                }
                className="rounded-xl border border-white/10 bg-[#111115] p-4 text-left cursor-pointer hover:border-blue-500/50 transition-colors"
              >
                <p className="text-xs text-zinc-500">
                  {rel.category} · <span className="capitalize">{rel.targetTool}</span>
                </p>
                <h3 className="font-display mt-1 text-sm font-semibold text-zinc-100">
                  {rel.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                  {rel.summary}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
