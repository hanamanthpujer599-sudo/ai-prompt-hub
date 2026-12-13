import React from "react";
import { ArrowLeft } from "lucide-react";
import { STUDIOS } from "../data/prompts";
import { ToolId } from "../types";

interface StudioShellProps {
  activeTool: Exclude<ToolId, "home">;
  onNavigate: (tool: ToolId) => void;
  children: React.ReactNode;
}

export const StudioShell: React.FC<StudioShellProps> = ({
  activeTool,
  onNavigate,
  children,
}) => {
  const current = STUDIOS.find((s) => s.id === activeTool) || STUDIOS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Horizontal Studio Switcher */}
      <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10">
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#121216] px-3 py-1.5 text-xs font-medium text-zinc-300 whitespace-nowrap shrink-0 cursor-pointer hover:border-white/20 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Home</span>
        </button>

        <div className="h-5 w-px bg-white/10 shrink-0" aria-hidden="true" />

        {STUDIOS.map((studio) => {
          const active = studio.id === activeTool;
          return (
            <button
              key={studio.id}
              type="button"
              onClick={() => onNavigate(studio.id)}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                active
                  ? "bg-blue-600 text-white"
                  : "bg-transparent text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              }`}
            >
              <span className="font-mono opacity-70 mr-1.5 tabular-nums">
                {studio.index}.
              </span>
              {studio.name}
            </button>
          );
        })}
      </div>

      {/* Studio Editorial Header */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-blue-400">
            <span className="font-mono tabular-nums mr-1.5">{current.index}.</span>
            {current.category}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl text-balance">
            {current.name}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-400 leading-relaxed">
            {current.description}
          </p>
        </div>
        <div className="text-xs text-zinc-500 font-mono tabular-nums">
          {current.capabilitySummary}
        </div>
      </div>

      {/* Workspace Content */}
      <div>{children}</div>
    </div>
  );
};
