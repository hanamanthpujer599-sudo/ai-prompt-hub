import React, { useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { PROMPT_CATEGORY_PAGES, STUDIOS } from "../data/prompts";
import { PageId, PromptCategorySlug } from "../types";

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId, categorySlug?: PromptCategorySlug) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleGo = (page: PageId, categorySlug?: PromptCategorySlug) => {
    setMobileOpen(false);
    onNavigate(page, categorySlug);
  };

  const navItems: Array<{ label: string; page: PageId }> = [
    { label: "Home", page: "home" },
    { label: "Studios", page: "studios" },
    { label: "Prompts", page: "library" },
    { label: "Voice Studio", page: "voice" },
    { label: "Contact", page: "contact" },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/10 bg-[#09090B]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleGo("home")}
          className="font-display text-lg font-bold tracking-tight text-zinc-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        >
          AI Prompt Hub
        </button>

        {/* Zone 2: 5 Single-Line Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          {navItems.map((item) => {
            const isActive =
              activePage === item.page ||
              (item.page === "library" && activePage === "prompt-detail");
            return (
              <button
                key={item.label}
                type="button"
                onClick={() =>
                  handleGo(
                    item.page,
                    item.page === "library" ? "all" : undefined
                  )
                }
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded ${
                  isActive ? "text-zinc-100" : "hover:text-zinc-100"
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-blue-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              handleGo(activePage === "chat" ? "library" : "chat", "all")
            }
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <span>{activePage === "chat" ? "Prompt Library" : "Open AI Chat"}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-lg border border-white/10 text-zinc-200 hover:bg-white/5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[82vh] overflow-y-auto border-b border-white/10 bg-[#0D0D11] px-4 py-4 shadow-2xl">
          <div className="flex flex-col gap-1">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleGo("home")}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-sm font-medium ${
                  activePage === "home"
                    ? "bg-blue-600/15 text-blue-300"
                    : "text-zinc-200 hover:bg-white/5"
                }`}
              >
                <span>Home</span>
              </button>
              <button
                type="button"
                onClick={() => handleGo("studios")}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-sm font-medium ${
                  activePage === "studios"
                    ? "bg-blue-600/15 text-blue-300"
                    : "text-zinc-200 hover:bg-white/5"
                }`}
              >
                <span>All Studios</span>
              </button>
            </div>

            <div className="my-2 h-px bg-white/10" />
            <p className="px-3 pb-1 text-xs font-medium text-zinc-500">
              AI Studios
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {STUDIOS.map((studio) => (
                <button
                  key={studio.id}
                  type="button"
                  onClick={() =>
                    handleGo(
                      studio.id,
                      studio.id === "library" ? "all" : undefined
                    )
                  }
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-sm font-medium ${
                    activePage === studio.id
                      ? "bg-blue-600/15 text-blue-300"
                      : "text-zinc-300 hover:bg-white/5"
                  }`}
                >
                  <span>
                    <span className="font-mono text-xs text-zinc-500 mr-2 tabular-nums">
                      {studio.index}.
                    </span>
                    {studio.name}
                  </span>
                </button>
              ))}
            </div>

            <div className="my-2 h-px bg-white/10" />
            <p className="px-3 pb-1 text-xs font-medium text-zinc-500">
              Prompt Category Pages
            </p>

            <div className="grid grid-cols-2 gap-1">
              {PROMPT_CATEGORY_PAGES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleGo("library", cat.slug)}
                  className="flex min-h-[40px] items-center rounded-lg px-3 text-left text-xs font-medium text-zinc-300 hover:bg-white/5"
                >
                  {cat.category}
                </button>
              ))}
            </div>

            <div className="my-2 h-px bg-white/10" />

            <button
              type="button"
              onClick={() => handleGo("contact")}
              className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-left text-sm font-medium ${
                activePage === "contact"
                  ? "bg-blue-600/15 text-blue-300"
                  : "text-zinc-300 hover:bg-white/5"
              }`}
            >
              <span>Contact Page</span>
              <ArrowUpRight className="h-4 w-4 text-zinc-500" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
