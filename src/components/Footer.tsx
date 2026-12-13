import React from "react";
import { Mail, Send, ArrowUpRight, Download } from "lucide-react";
import { PROMPT_CATEGORY_PAGES, STUDIOS } from "../data/prompts";
import { PageId, PromptCategorySlug } from "../types";

interface FooterProps {
  onNavigate: (page: PageId, categorySlug?: PromptCategorySlug) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer
      id="contact"
      className="mt-20 border-t border-white/10 bg-[#09090B] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Direct Contact */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-100">
              AI Prompt Hub
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-400">
              Eight integrated Gemini-powered studios and multi-page prompt
              collections built for creators, writers, and builders across
              Android and desktop browsers.
            </p>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm">
                <span className="text-zinc-500 min-w-[90px]">Email</span>
                <a
                  href="mailto:Hanamanthpujer599@gmail.com"
                  className="inline-flex items-center gap-2 font-medium text-zinc-200 hover:text-blue-400 transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-blue-400 shrink-0" aria-hidden="true" />
                  <span>Hanamanthpujer599@gmail.com</span>
                </a>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm">
                <span className="text-zinc-500 min-w-[90px]">Instagram</span>
                <a
                  href="https://instagram.com/the_ai_prompt_hub"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-zinc-200 hover:text-blue-400 transition-colors"
                >
                  <span>@the_ai_prompt_hub</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-sm">
                <span className="text-zinc-500 min-w-[90px]">Telegram</span>
                <a
                  href="https://t.me/aiprompthubhan"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-zinc-200 hover:text-blue-400 transition-colors"
                >
                  <Send className="h-3.5 w-3.5 text-blue-400 shrink-0" aria-hidden="true" />
                  <span>@aiprompthubhan</span>
                </a>
              </div>
            </div>
          </div>

          {/* Studios & Prompt Category Pages Directory */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h3 className="text-sm font-semibold text-zinc-200">
                Platform Workspaces
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-4">
                {STUDIOS.map((studio) => (
                  <button
                    key={studio.id}
                    type="button"
                    onClick={() =>
                      onNavigate(
                        studio.id,
                        studio.id === "library" ? "all" : undefined
                      )
                    }
                    className="text-left text-sm text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer py-1"
                  >
                    <span className="font-mono text-xs text-zinc-600 mr-1.5 tabular-nums">
                      {studio.index}.
                    </span>
                    {studio.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-6">
              <h3 className="text-sm font-semibold text-zinc-200">
                Prompt Category Pages
              </h3>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                {PROMPT_CATEGORY_PAGES.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => onNavigate("library", cat.slug)}
                    className="text-xs text-zinc-400 hover:text-blue-400 transition-colors cursor-pointer py-1"
                  >
                    {cat.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#111115] p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-zinc-100">
                    Portable Project Architecture
                  </p>
                  <p className="mt-1 text-xs text-zinc-400 leading-relaxed">
                    Zero paid database lock-in. Export as a ZIP, set{" "}
                    <code className="font-mono text-zinc-300">GEMINI_API_KEY</code>,
                    and run with <code className="font-mono text-zinc-300">npm run build</code>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href="/api/export-zip"
                    download="ai-prompt-hub.zip"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-blue-500 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download ZIP</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onNavigate("contact")}
                    className="min-h-[38px] rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer hover:bg-white/10 transition-colors"
                  >
                    Contact Page
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AI Prompt Hub. All rights reserved.</p>
          <p>
            Contact: Hanamanthpujer599@gmail.com · IG @the_ai_prompt_hub · TG @aiprompthubhan
          </p>
        </div>
      </div>
    </footer>
  );
};
