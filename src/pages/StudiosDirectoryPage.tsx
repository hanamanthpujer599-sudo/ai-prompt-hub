import React, { useState } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { PROMPT_CATEGORY_PAGES, STUDIOS } from "../data/prompts";
import { StudioThumbnail } from "../components/StudioThumbnail";
import { PageId, PromptCategorySlug } from "../types";

interface StudiosDirectoryPageProps {
  onNavigate: (page: PageId, categorySlug?: PromptCategorySlug) => void;
}

type StudioFilter = "All" | "Visual & Video" | "Text & Research" | "Audio & Prompts";

export const StudiosDirectoryPage: React.FC<StudiosDirectoryPageProps> = ({
  onNavigate,
}) => {
  const [filter, setFilter] = useState<StudioFilter>("All");

  const filteredStudios = STUDIOS.filter((s) => {
    if (filter === "All") return true;
    if (filter === "Visual & Video")
      return s.id === "image" || s.id === "video" || s.id === "photo";
    if (filter === "Text & Research")
      return s.id === "chat" || s.id === "writing" || s.id === "browsing";
    return s.id === "voice" || s.id === "library";
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-2 text-xs text-zinc-400">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Home</span>
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-zinc-200">All AI Studios</span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-white/10 pb-6">
        <div>
          <p className="text-xs font-medium text-blue-400">
            Workspace Directory
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl text-balance">
            Eight dedicated AI studios built for everyday production.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
            Open any tool page below or jump straight into one of the eleven
            category and length prompt collections.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              "All",
              "Visual & Video",
              "Text & Research",
              "Audio & Prompts",
            ] as StudioFilter[]
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                filter === tab
                  ? "bg-blue-600 text-white"
                  : "border border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-100"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Studios Grid — Every Card Has a Cohesive Thumbnail */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredStudios.map((studio) => (
          <button
            key={studio.id}
            type="button"
            onClick={() =>
              onNavigate(studio.id, studio.id === "library" ? "all" : undefined)
            }
            className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#111115] text-left cursor-pointer hover:border-blue-500/50 transition-colors"
          >
            <StudioThumbnail
              variant={studio.id}
              label={studio.name}
              className="aspect-[16/10] w-full border-b border-white/10"
            />

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span>
                    <span className="font-mono text-blue-400 tabular-nums mr-1.5">
                      {studio.index}.
                    </span>
                    {studio.category}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-blue-400 transition-colors" />
                </div>
                <h2 className="font-display mt-2 text-xl font-semibold text-zinc-100">
                  {studio.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {studio.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="font-mono text-zinc-500 tabular-nums">
                  {studio.capabilitySummary}
                </span>
                <span className="font-semibold text-blue-400 group-hover:text-blue-300">
                  Open Page
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Prompt Category Sub-Pages Directory */}
      <div className="mt-14 border-t border-white/10 pt-10">
        <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-100">
          Dedicated Prompt Category &amp; Length Pages
        </h2>
        <p className="mt-1.5 text-sm text-zinc-400">
          Jump directly to short quick-run prompts, long mega-prompts, or
          discipline-specific collections.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROMPT_CATEGORY_PAGES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onNavigate("library", cat.slug)}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#111115] text-left cursor-pointer hover:border-blue-500/50 transition-colors"
            >
              <StudioThumbnail
                variant={cat.slug === "all" ? "library" : cat.slug}
                label={cat.title}
                className="h-28 w-full border-b border-white/10"
              />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-xs text-blue-400">
                    <span>{cat.category}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-blue-400" />
                  </div>
                  <h3 className="font-display mt-1.5 text-base font-semibold text-zinc-100">
                    {cat.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {cat.description}
                  </p>
                </div>
                <p className="mt-4 font-mono text-[11px] text-zinc-500">
                  /prompts{cat.slug === "all" ? "" : `/${cat.slug}`}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
