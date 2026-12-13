import React, { useEffect, useState } from "react";
import {
  Search,
  Copy,
  Check,
  Bookmark,
  Plus,
  Download,
  Upload,
  ArrowRight,
  Sparkles,
  Loader2,
  X,
  AlertCircle,
  FileText,
  Wand2,
} from "lucide-react";
import { CURATED_PROMPTS, PROMPT_CATEGORY_PAGES } from "../data/prompts";
import { StudioThumbnail } from "../components/StudioThumbnail";
import {
  PromptCategory,
  PromptCategorySlug,
  PromptItem,
  PromptLength,
  ToolId,
} from "../types";

interface PromptLibraryStudioProps {
  categorySlug: PromptCategorySlug;
  onChangeCategorySlug: (slug: PromptCategorySlug) => void;
  onOpenPromptDetail: (promptId: string) => void;
  onLaunchPrompt: (item: PromptItem) => void;
}

const CUSTOM_KEY = "ai_prompt_hub_custom_prompts_v1";
const SAVED_KEY = "ai_prompt_hub_saved_ids_v1";
const RECENT_KEY = "ai_prompt_hub_recent_ids_v1";

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export const PromptLibraryStudio: React.FC<PromptLibraryStudioProps> = ({
  categorySlug,
  onChangeCategorySlug,
  onOpenPromptDetail,
  onLaunchPrompt,
}) => {
  const [search, setSearch] = useState("");
  const [lengthFilter, setLengthFilter] = useState<PromptLength>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const activeCategoryMeta =
    PROMPT_CATEGORY_PAGES.find((c) => c.slug === categorySlug) ||
    PROMPT_CATEGORY_PAGES[0];

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [customPrompts, setCustomPrompts] = useState<PromptItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      return raw ? (JSON.parse(raw) as PromptItem[]) : [];
    } catch {
      return [];
    }
  });

  // Manual New Prompt form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] =
    useState<Exclude<PromptCategory, "All">>("Chat & Code");
  const [newSummary, setNewSummary] = useState("");
  const [newPromptText, setNewPromptText] = useState("");

  // AI Prompt Generator form
  const [showAiGen, setShowAiGen] = useState(false);
  const [aiGoal, setAiGoal] = useState("");
  const [aiCategory, setAiCategory] =
    useState<Exclude<PromptCategory, "All">>("Chat & Code");
  const [aiLength, setAiLength] = useState<"short" | "long">("long");
  const [aiGenerating, setAiGenerating] = useState(false);

  // Optimizer drawer
  const [enhancingId, setEnhancingId] = useState<string | null>(null);
  const [enhancedResult, setEnhancedResult] = useState<{
    source: PromptItem;
    enhancedPrompt: string;
    variables: string[];
    usageTips: string;
  } | null>(null);
  const [enhanceError, setEnhanceError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(customPrompts));
    } catch {
      // ignore
    }
  }, [customPrompts]);

  const recordRecent = (id: string) => {
    setRecentIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 5);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const allPrompts = [...customPrompts, ...CURATED_PROMPTS];

  const shortTotal = allPrompts.filter((p) => p.length === "short").length;
  const longTotal = allPrompts.filter((p) => p.length === "long").length;

  const filtered = allPrompts.filter((item) => {
    const matchesCat =
      activeCategoryMeta.category === "All"
        ? true
        : activeCategoryMeta.category === "Short"
          ? item.length === "short"
          : activeCategoryMeta.category === "Long"
            ? item.length === "long"
            : activeCategoryMeta.category === "Saved"
              ? savedIds.includes(item.id)
              : item.category === activeCategoryMeta.category;

    const matchesLength =
      lengthFilter === "all" ? true : item.length === lengthFilter;

    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.prompt.toLowerCase().includes(q);

    return matchesCat && matchesLength && matchesSearch;
  });

  const recentPrompts = recentIds
    .map((id) => allPrompts.find((p) => p.id === id))
    .filter((p): p is PromptItem => Boolean(p));

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const mapCategoryToTool = (
    cat: Exclude<PromptCategory, "All">
  ): Exclude<ToolId, "home" | "library"> => {
    switch (cat) {
      case "Image":
        return "image";
      case "Video":
        return "video";
      case "Photo":
        return "photo";
      case "Writing":
        return "writing";
      case "Voice":
        return "voice";
      case "Browsing":
        return "browsing";
      default:
        return "chat";
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPromptText.trim()) return;
    const words = countWords(newPromptText);
    const created: PromptItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      targetTool: mapCategoryToTool(newCategory),
      length: words <= 35 ? "short" : "long",
      summary: newSummary.trim() || "Custom saved prompt template",
      prompt: newPromptText.trim(),
      isCustom: true,
    };
    setCustomPrompts((prev) => [created, ...prev]);
    setSavedIds((prev) => [created.id, ...prev]);
    setNewTitle("");
    setNewSummary("");
    setNewPromptText("");
    setShowNewForm(false);
  };

  const handleAiGeneratePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiGoal.trim() || aiGenerating) return;
    setAiGenerating(true);
    setEnhanceError(null);

    try {
      const res = await fetch("/api/prompt-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal: aiGoal,
          category: aiCategory,
          length: aiLength,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate prompt.");

      const created: PromptItem = {
        id: `ai-gen-${Date.now()}`,
        title: data.title || "AI Crafted Prompt",
        category: aiCategory,
        targetTool: mapCategoryToTool(aiCategory),
        length: aiLength,
        summary: data.summary || aiGoal.trim(),
        prompt: data.prompt || "",
        isCustom: true,
      };
      setCustomPrompts((prev) => [created, ...prev]);
      setSavedIds((prev) => [created.id, ...prev]);
      setAiGoal("");
      setShowAiGen(false);
    } catch (err) {
      setEnhanceError(
        err instanceof Error ? err.message : "Failed to generate prompt."
      );
    } finally {
      setAiGenerating(false);
    }
  };

  const handleEnhance = async (item: PromptItem) => {
    setEnhancingId(item.id);
    setEnhanceError(null);
    try {
      const res = await fetch("/api/prompt-enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: item.prompt,
          category: item.category,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Optimization failed.");
      setEnhancedResult({ source: item, ...data });
    } catch (err) {
      setEnhanceError(
        err instanceof Error ? err.message : "Failed to optimize prompt."
      );
    } finally {
      setEnhancingId(null);
    }
  };

  const handleExportLibrary = () => {
    const blob = new Blob([JSON.stringify(allPrompts, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-prompt-hub-library-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportLibrary = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "[]"));
        if (!Array.isArray(parsed)) throw new Error("Expected JSON array.");
        const valid: PromptItem[] = parsed
          .filter((p) => p && p.title && p.prompt)
          .map((p, idx) => {
            const cat = (
              [
                "Chat & Code",
                "Image",
                "Video",
                "Photo",
                "Writing",
                "Voice",
                "Browsing",
              ].includes(p.category)
                ? p.category
                : "Chat & Code"
            ) as Exclude<PromptCategory, "All">;
            return {
              id: p.id || `imported-${Date.now()}-${idx}`,
              title: String(p.title),
              category: cat,
              targetTool: mapCategoryToTool(cat),
              length:
                p.length === "short" || p.length === "long"
                  ? p.length
                  : countWords(String(p.prompt)) <= 35
                    ? "short"
                    : "long",
              summary: String(p.summary || "Imported prompt template"),
              prompt: String(p.prompt),
              isCustom: true,
            };
          });
        setCustomPrompts((prev) => [...valid, ...prev]);
        setImportNotice(`Imported ${valid.length} prompt templates.`);
        setTimeout(() => setImportNotice(null), 3000);
      } catch {
        setEnhanceError("Could not parse imported JSON file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Category Page Banner with Visual Thumbnail */}
      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-white/10 bg-[#111115] lg:grid-cols-12">
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10">
          <StudioThumbnail
            variant={
              activeCategoryMeta.slug === "all"
                ? "library"
                : activeCategoryMeta.slug
            }
            label={activeCategoryMeta.title}
            className="h-40 lg:h-full w-full"
          />
        </div>
        <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-xs text-blue-400">
                /prompts
                {activeCategoryMeta.slug === "all"
                  ? ""
                  : `/${activeCategoryMeta.slug}`}
              </p>
              <h2 className="font-display mt-1 text-xl font-bold text-zinc-100 sm:text-2xl">
                {activeCategoryMeta.title}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
                {activeCategoryMeta.description}
              </p>
            </div>
            <div className="font-mono text-xs text-zinc-400 tabular-nums shrink-0">
              {filtered.length} shown · {shortTotal} short · {longTotal} long
            </div>
          </div>

          <p className="mt-4 border-t border-white/10 pt-3 text-xs text-zinc-400">
            <span className="font-semibold text-zinc-200">Tip:</span>{" "}
            {activeCategoryMeta.tip}
          </p>
        </div>
      </div>

      {/* Category & Length Page Links */}
      <div
        aria-label="Prompt category pages"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {PROMPT_CATEGORY_PAGES.map((cat) => {
          const isCurrent = cat.slug === activeCategoryMeta.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onChangeCategorySlug(cat.slug)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isCurrent
                  ? "bg-blue-600 text-white"
                  : "bg-[#111115] border border-white/10 text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {cat.category}
              {cat.slug === "saved" && ` (${savedIds.length})`}
              {cat.slug === "short" && ` (${shortTotal})`}
              {cat.slug === "long" && ` (${longTotal})`}
            </button>
          );
        })}
      </div>

      {/* Search, Length Toggle & Action Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111115] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${activeCategoryMeta.title}...`}
              className="w-full min-h-[42px] rounded-lg border border-white/15 bg-[#09090B] pr-4 pl-10 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Length Filter Segmented Control */}
          <div className="inline-flex rounded-lg border border-white/10 bg-[#09090B] p-1 shrink-0">
            {(
              [
                { id: "all", label: "All Lengths" },
                { id: "short", label: "Short" },
                { id: "long", label: "Long" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLengthFilter(opt.id)}
                className={`min-h-[34px] rounded-md px-3 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  lengthFilter === opt.id
                    ? "bg-blue-600 text-white"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/5">
            <Upload className="h-3.5 w-3.5" />
            <span>Import</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportLibrary}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={handleExportLibrary}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAiGen((p) => !p);
              setShowNewForm(false);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-600/15 px-3.5 py-2 text-xs font-semibold text-blue-200 cursor-pointer hover:bg-blue-600/25"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>AI Prompt Builder</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowNewForm((p) => !p);
              setShowAiGen(false);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            <span>New Prompt</span>
          </button>
        </div>
      </div>

      {importNotice && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-200">
          {importNotice}
        </div>
      )}

      {/* Recent Prompts Strip */}
      {recentPrompts.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-zinc-500 shrink-0">Recent:</span>
          {recentPrompts.map((rp) => (
            <button
              key={rp.id}
              type="button"
              onClick={() => onOpenPromptDetail(rp.id)}
              className="rounded-lg border border-white/10 bg-[#111115] px-3 py-1.5 text-zinc-300 whitespace-nowrap shrink-0 cursor-pointer hover:border-blue-500/40 hover:text-white"
            >
              {rp.title}
            </button>
          ))}
        </div>
      )}

      {/* AI Prompt Builder Form */}
      {showAiGen && (
        <form
          onSubmit={handleAiGeneratePrompt}
          className="rounded-xl border border-blue-500/40 bg-[#111115] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-zinc-100">
              AI Prompt Builder (Generate Short or Long Template)
            </h3>
            <button
              type="button"
              onClick={() => setShowAiGen(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <select
              value={aiCategory}
              onChange={(e) =>
                setAiCategory(e.target.value as Exclude<PromptCategory, "All">)
              }
              className="min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-sm text-zinc-100"
            >
              {(
                [
                  "Chat & Code",
                  "Image",
                  "Video",
                  "Photo",
                  "Writing",
                  "Voice",
                  "Browsing",
                ] as const
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/15 bg-[#09090B] p-1">
              <button
                type="button"
                onClick={() => setAiLength("short")}
                className={`rounded-md text-xs font-semibold cursor-pointer ${
                  aiLength === "short"
                    ? "bg-blue-600 text-white"
                    : "text-zinc-400"
                }`}
              >
                Short (Quick)
              </button>
              <button
                type="button"
                onClick={() => setAiLength("long")}
                className={`rounded-md text-xs font-semibold cursor-pointer ${
                  aiLength === "long"
                    ? "bg-blue-600 text-white"
                    : "text-zinc-400"
                }`}
              >
                Long (Detailed)
              </button>
            </div>
          </div>

          <textarea
            rows={3}
            required
            value={aiGoal}
            onChange={(e) => setAiGoal(e.target.value)}
            placeholder="Describe what you want this prompt template to accomplish..."
            className="w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-sm text-zinc-100"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={aiGenerating}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-50"
            >
              {aiGenerating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Crafting Template...</span>
                </>
              ) : (
                <>
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Generate &amp; Save Template</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Manual Create Custom Prompt Panel */}
      {showNewForm && (
        <form
          onSubmit={handleCreateCustom}
          className="rounded-xl border border-blue-500/40 bg-[#111115] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-zinc-100">
              Save Custom Prompt
            </h3>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Prompt title"
              className="min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-sm text-zinc-100"
            />
            <select
              value={newCategory}
              onChange={(e) =>
                setNewCategory(
                  e.target.value as Exclude<PromptCategory, "All">
                )
              }
              className="min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-sm text-zinc-100"
            >
              {(
                [
                  "Chat & Code",
                  "Image",
                  "Video",
                  "Photo",
                  "Writing",
                  "Voice",
                  "Browsing",
                ] as const
              ).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            value={newSummary}
            onChange={(e) => setNewSummary(e.target.value)}
            placeholder="One-line description of what this prompt produces"
            className="w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-sm text-zinc-100"
          />

          <textarea
            rows={4}
            required
            value={newPromptText}
            onChange={(e) => setNewPromptText(e.target.value)}
            placeholder="Write your prompt template (use [Variable Name] for placeholders)..."
            className="w-full rounded-lg border border-white/15 bg-[#09090B] p-3 font-mono text-xs text-zinc-100"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500"
            >
              Save to Library
            </button>
          </div>
        </form>
      )}

      {enhanceError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <span>{enhanceError}</span>
        </div>
      )}

      {/* Gemini Enhanced Prompt Drawer */}
      {enhancedResult && (
        <div className="rounded-xl border border-blue-500/40 bg-[#111115] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-semibold text-blue-300">
              Optimized Version: {enhancedResult.source.title}
            </h3>
            <button
              type="button"
              onClick={() => setEnhancedResult(null)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="rounded-lg border border-white/10 bg-[#09090B] p-4 font-mono text-xs leading-relaxed text-zinc-200 whitespace-pre-wrap">
            {enhancedResult.enhancedPrompt}
          </p>
          <p className="text-xs text-zinc-400">{enhancedResult.usageTips}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                handleCopy("enhanced-opt", enhancedResult.enhancedPrompt)
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-200 cursor-pointer hover:bg-white/5"
            >
              {copiedId === "enhanced-opt" ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>Copy Optimized</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onLaunchPrompt({
                  ...enhancedResult.source,
                  prompt: enhancedResult.enhancedPrompt,
                })
              }
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500"
            >
              <span>Launch Optimized in Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Prompt Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#111115] p-12 text-center">
          <p className="text-sm text-zinc-300">
            No prompts match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              onChangeCategorySlug("all");
              setLengthFilter("all");
              setSearch("");
            }}
            className="mt-3 text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            const words = countWords(item.prompt);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#111115]"
              >
                <div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-zinc-500 font-mono tabular-nums">
                        {item.category}
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span className="capitalize">{item.length}</span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span>{words}w</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleSave(item.id)}
                        aria-label={isSaved ? "Remove bookmark" : "Save bookmark"}
                        className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                          isSaved
                            ? "text-blue-400 bg-blue-600/15"
                            : "text-zinc-500 hover:text-zinc-200"
                        }`}
                      >
                        <Bookmark
                          className="h-4 w-4"
                          fill={isSaved ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        recordRecent(item.id);
                        onOpenPromptDetail(item.id);
                      }}
                      className="font-display mt-1.5 block text-left text-base font-semibold text-zinc-100 hover:text-blue-400 transition-colors cursor-pointer"
                    >
                      {item.title}
                    </button>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {item.summary}
                    </p>
                    <p className="mt-3 line-clamp-4 rounded-lg bg-[#09090B] p-3 font-mono text-xs leading-relaxed text-zinc-300">
                      {item.prompt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        recordRecent(item.id);
                        onOpenPromptDetail(item.id);
                      }}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-300 cursor-pointer hover:bg-white/5"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Page</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.prompt)}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-300 cursor-pointer hover:bg-white/5"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedId === item.id ? "Copied" : "Copy"}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEnhance(item)}
                      disabled={enhancingId === item.id}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-300 cursor-pointer hover:bg-white/5 disabled:opacity-50"
                    >
                      {enhancingId === item.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                      )}
                      <span>Optimize</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      recordRecent(item.id);
                      onLaunchPrompt(item);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-blue-600/20 px-3 py-1 text-xs font-semibold text-blue-300 cursor-pointer hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    <span>Open</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
