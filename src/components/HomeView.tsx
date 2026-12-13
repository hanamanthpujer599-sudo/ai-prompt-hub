import React, { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  MessageSquare,
  PenLine,
  Globe,
  BookOpen,
} from "lucide-react";
import {
  CURATED_PROMPTS,
  HERO_IMAGE,
  PROMPT_CATEGORY_PAGES,
  STUDIOS,
} from "../data/prompts";
import { PageId, PromptCategory, PromptCategorySlug, PromptItem } from "../types";

interface HomeViewProps {
  onNavigate: (
    page: PageId,
    categorySlug?: PromptCategorySlug,
    promptDetailId?: string
  ) => void;
  onLaunchPrompt: (item: PromptItem) => void;
}

const PREVIEW_CATEGORIES: PromptCategory[] = [
  "All",
  "Chat & Code",
  "Image",
  "Video",
  "Writing",
  "Voice",
  "Browsing",
];

function StudioVectorArtwork({ id }: { id: string }) {
  if (id === "chat") {
    return (
      <svg
        viewBox="0 0 360 160"
        className="h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="chatGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="360" height="160" fill="url(#chatGrad)" />
        <rect
          x="24"
          y="26"
          width="210"
          height="34"
          rx="8"
          fill="#18181B"
          stroke="#27272A"
        />
        <line x1="40" y1="43" x2="185" y2="43" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
        <rect
          x="110"
          y="74"
          width="226"
          height="58"
          rx="8"
          fill="#1E3A8A"
          fillOpacity="0.35"
          stroke="#3B82F6"
          strokeOpacity="0.45"
        />
        <line x1="128" y1="95" x2="295" y2="95" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="128" y1="112" x2="245" y2="112" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "writing") {
    return (
      <svg viewBox="0 0 360 160" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="writeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="360" height="160" fill="url(#writeGrad)" />
        <line x1="28" y1="36" x2="176" y2="36" stroke="#E4E4E7" strokeWidth="4" strokeLinecap="round" />
        <line x1="28" y1="62" x2="320" y2="62" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
        <line x1="28" y1="80" x2="296" y2="80" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
        <line x1="28" y1="98" x2="310" y2="98" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
        <line x1="28" y1="116" x2="220" y2="116" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === "browsing") {
    return (
      <svg viewBox="0 0 360 160" className="h-full w-full" aria-hidden="true">
        <circle cx="180" cy="80" r="56" fill="none" stroke="#27272A" strokeWidth="1.5" />
        <ellipse cx="180" cy="80" rx="28" ry="56" fill="none" stroke="#3B82F6" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="124" y1="80" x2="236" y2="80" stroke="#3B82F6" strokeOpacity="0.45" strokeWidth="1.5" />
        <line x1="133" y1="52" x2="227" y2="52" stroke="#27272A" strokeWidth="1.5" />
        <line x1="133" y1="108" x2="227" y2="108" stroke="#27272A" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 160" className="h-full w-full" aria-hidden="true">
      <rect x="28" y="28" width="92" height="104" rx="8" fill="#18181B" stroke="#27272A" />
      <rect x="134" y="28" width="92" height="104" rx="8" fill="#18181B" stroke="#3B82F6" strokeOpacity="0.4" />
      <rect x="240" y="28" width="92" height="104" rx="8" fill="#18181B" stroke="#27272A" />
      <line x1="42" y1="54" x2="102" y2="54" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="148" y1="54" x2="208" y2="54" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="254" y1="54" x2="314" y2="54" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="42" y1="76" x2="88" y2="76" stroke="#3F3F46" strokeWidth="2" strokeLinecap="round" />
      <line x1="148" y1="76" x2="196" y2="76" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      <line x1="254" y1="76" x2="300" y2="76" stroke="#3F3F46" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function StudioGlyph({ id }: { id: string }) {
  if (id === "chat") return <MessageSquare className="h-4 w-4 text-blue-400" aria-hidden="true" />;
  if (id === "writing") return <PenLine className="h-4 w-4 text-blue-400" aria-hidden="true" />;
  if (id === "browsing") return <Globe className="h-4 w-4 text-blue-400" aria-hidden="true" />;
  return <BookOpen className="h-4 w-4 text-blue-400" aria-hidden="true" />;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onLaunchPrompt,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory>("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const visiblePrompts = CURATED_PROMPTS.filter((item) =>
    selectedCategory === "All" ? true : item.category === selectedCategory
  ).slice(0, 6);

  const activeCategoryMeta = PROMPT_CATEGORY_PAGES.find(
    (c) => c.category === selectedCategory
  );

  const handleCopy = async (item: PromptItem) => {
    try {
      await navigator.clipboard.writeText(item.prompt);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-6 py-2"
          >
            <div>
              <p className="text-sm font-medium text-blue-400">
                Multi-Studio AI Creative Platform
              </p>

              <h1
                className="font-display mt-4 font-bold tracking-tight text-zinc-50 text-balance"
                style={{ fontSize: "clamp(2.25rem, 4.1vw, 3.75rem)", lineHeight: 1.06 }}
              >
                Eight AI studios and a curated prompt hub in one workspace.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
                Chat, design vector graphics, direct video storyboards, color-grade
                photographs, draft long-form prose, synthesize studio audio,
                browse grounded web sources, and explore dedicated prompt
                category pages—built for Android phones and desktops.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate("chat")}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white cursor-pointer transition-colors duration-150 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                >
                  <span>Launch AI Chat</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("library", "all")}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-5 py-3 text-sm font-medium text-zinc-200 cursor-pointer transition-colors duration-150 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span>Browse Prompt Pages</span>
                </button>
              </div>
            </div>

            <div className="mt-10 border-t border-white/10 pt-5 text-xs text-zinc-500 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span>Google Gemini API</span>
              <span aria-hidden="true">·</span>
              <span>Browser Canvas &amp; Audio</span>
              <span aria-hidden="true">·</span>
              <span>No Paid SaaS Dependencies</span>
            </div>
          </motion.div>

          {/* Right Hero Photography */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[#111115]">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="AI Prompt Hub architectural creative studio workspace"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-blue-950/40 p-8 text-center">
                  <span className="font-display text-xl font-semibold text-zinc-300">
                    AI Prompt Hub Studio Workspace
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/85 via-[#09090B]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-xs font-medium text-blue-300">
                  Unified Creative Suite
                </p>
                <p className="mt-1 text-sm font-medium text-zinc-100">
                  Switch seamlessly between Chat, Image, Video, Photo, Writing,
                  Voice, Browsing, and dedicated Prompt Pages.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Metric Strip below Hero Split */}
        <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 lg:grid-cols-4">
          <div className="bg-[#0F0F13] p-5">
            <p className="font-mono text-2xl font-semibold text-zinc-100 tabular-nums">
              08
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Dedicated AI tool pages with cross-studio prompt launch
            </p>
          </div>
          <div className="bg-[#0F0F13] p-5">
            <p className="font-mono text-2xl font-semibold text-zinc-100 tabular-nums">
              120+
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Short &amp; long prompts across 11 category pages &amp; detail views
            </p>
          </div>
          <div className="bg-[#0F0F13] p-5">
            <p className="font-mono text-2xl font-semibold text-zinc-100 tabular-nums">
              5 Voices
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Single-speaker WAV synthesis, dialogue &amp; transcription
            </p>
          </div>
          <div className="bg-[#0F0F13] p-5">
            <p className="font-mono text-2xl font-semibold text-zinc-100 tabular-nums">
              100%
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Portable ZIP-ready full-stack project with zero lock-in
            </p>
          </div>
        </div>
      </section>

      {/* 2. THE EIGHT STUDIOS BENTO GRID */}
      <section
        id="studios-grid"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-blue-400">
              Interactive Tool Suite
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl text-balance">
              All eight creative studios, ready in one tap.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("studios")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            <span>Open Studios Directory Page</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {STUDIOS.map((studio) => {
            const hasPhoto = Boolean(studio.image);
            const spanClass =
              studio.id === "chat" || studio.id === "image"
                ? "lg:col-span-6"
                : "lg:col-span-4";

            return (
              <button
                key={studio.id}
                type="button"
                onClick={() =>
                  onNavigate(
                    studio.id,
                    studio.id === "library" ? "all" : undefined
                  )
                }
                className={`group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#111115] text-left cursor-pointer transition-colors duration-150 hover:border-blue-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${spanClass}`}
              >
                {hasPhoto ? (
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900 border-b border-white/10">
                    <img
                      src={studio.image}
                      alt={`${studio.name} studio showcase`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111115] via-[#111115]/25 to-transparent" />
                  </div>
                ) : (
                  <div className="relative h-40 w-full overflow-hidden border-b border-white/10 bg-[#0D0D11]">
                    <StudioVectorArtwork id={studio.id} />
                    <div className="absolute top-4 left-5 flex items-center gap-2 text-xs font-medium text-zinc-400">
                      <StudioGlyph id={studio.id} />
                      <span>{studio.category}</span>
                    </div>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-zinc-500">
                        <span className="font-mono text-blue-400 tabular-nums mr-1.5">
                          {studio.index}.
                        </span>
                        {studio.category}
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-400"
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="font-display mt-2 text-xl font-semibold tracking-tight text-zinc-100">
                      {studio.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {studio.description}
                    </p>
                  </div>

                  <p className="mt-5 border-t border-white/10 pt-3 font-mono text-xs text-zinc-500 tabular-nums">
                    {studio.capabilitySummary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED PROMPT LIBRARY & CATEGORY PAGES PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-white/10 bg-[#101014] p-6 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium text-blue-400">
                08. AI Prompt Library &amp; Category Pages
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
                Explore prompt pages or launch templates directly.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter prompt preview by category"
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {PREVIEW_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                    selectedCategory === cat
                      ? "bg-blue-600 text-white"
                      : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visiblePrompts.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#09090B] p-5"
              >
                <div>
                  <p className="text-xs text-zinc-500 font-mono tabular-nums">
                    {item.category}
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span className="capitalize">{item.length}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span className="capitalize">{item.targetTool} Studio</span>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate("prompt-detail", activeCategoryMeta?.slug, item.id)
                    }
                    className="font-display mt-1.5 block text-left text-base font-semibold text-zinc-100 hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {item.title}
                  </button>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {item.summary}
                  </p>
                  <p className="mt-3 line-clamp-3 rounded-lg bg-[#121216] p-3 font-mono text-xs leading-relaxed text-zinc-300">
                    {item.prompt}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:bg-white/5 transition-colors"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onLaunchPrompt(item)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-blue-600/15 px-3 py-1.5 text-xs font-semibold text-blue-300 cursor-pointer hover:bg-blue-600 hover:text-white transition-colors"
                  >
                    <span>Open in Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span className="text-zinc-500">Category Pages:</span>
              {PROMPT_CATEGORY_PAGES.filter((c) => c.slug !== "all").map(
                (cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => onNavigate("library", cat.slug)}
                    className="hover:text-blue-400 cursor-pointer transition-colors"
                  >
                    {cat.category}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onNavigate("library", activeCategoryMeta?.slug || "all")
              }
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              <span>
                Open {selectedCategory === "All" ? "Full" : selectedCategory} Prompt Page
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. ARCHITECTURE & EXPORTABILITY PROOF */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 border-t border-white/10 pt-10 md:grid-cols-3">
          <div>
            <p className="font-mono text-xs text-blue-400 tabular-nums">01.</p>
            <h3 className="font-display mt-2 text-lg font-semibold text-zinc-100">
              Server-Side Gemini Integration
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Every text stream, multimodal photo critique, speech synthesis
              call, and web-grounded search runs through dedicated Express API
              routes using the official Google GenAI SDK.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs text-blue-400 tabular-nums">02.</p>
            <h3 className="font-display mt-2 text-lg font-semibold text-zinc-100">
              Zero Paid Dependency Lock-In
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Image vector rendering, PNG conversion, pixel color grading, and
              storyboard WebM video exports run natively in your browser via
              HTML5 Canvas without external paid SaaS subscriptions.
            </p>
          </div>

          <div>
            <p className="font-mono text-xs text-blue-400 tabular-nums">03.</p>
            <h3 className="font-display mt-2 text-lg font-semibold text-zinc-100">
              Built for Android &amp; Desktop
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Responsive grids, thumb-friendly 44px touch targets, and dedicated
              multi-page routing make every studio and prompt page effortless on
              phones and desktop monitors.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
