import React, { useState } from "react";
import { ArrowLeft, Mail, Send, ArrowUpRight, Copy, Check, Download } from "lucide-react";
import { PageId } from "../types";

interface ContactPageProps {
  onNavigate: (page: PageId) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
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
        <span className="text-zinc-200">Contact</span>
      </div>

      <div className="border-b border-white/10 pb-8">
        <p className="text-xs font-medium text-blue-400">
          Direct Channels &amp; Community
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl text-balance">
          Connect with AI Prompt Hub.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
          Reach out for prompt collaborations, platform feedback, custom AI
          workflow requests, or community updates on Instagram and Telegram.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Email Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-6">
          <div>
            <Mail className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <h2 className="font-display mt-4 text-lg font-semibold text-zinc-100">
              Email
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Direct inquiries and partnerships
            </p>
            <p className="mt-4 font-mono text-sm text-zinc-100 break-all">
              Hanamanthpujer599@gmail.com
            </p>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <a
              href="mailto:Hanamanthpujer599@gmail.com"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <span>Send Email</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => handleCopy("email", "Hanamanthpujer599@gmail.com")}
              aria-label="Copy email address"
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 px-3 text-zinc-300 cursor-pointer hover:bg-white/5"
            >
              {copiedField === "email" ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Instagram Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-6">
          <div>
            <ArrowUpRight className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <h2 className="font-display mt-4 text-lg font-semibold text-zinc-100">
              Instagram
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Daily prompt drops and visual showcases
            </p>
            <p className="mt-4 font-mono text-sm text-zinc-100">
              @the_ai_prompt_hub
            </p>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <a
              href="https://instagram.com/the_ai_prompt_hub"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <span>Open Instagram</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => handleCopy("ig", "@the_ai_prompt_hub")}
              aria-label="Copy Instagram handle"
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 px-3 text-zinc-300 cursor-pointer hover:bg-white/5"
            >
              {copiedField === "ig" ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Telegram Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111115] p-6">
          <div>
            <Send className="h-5 w-5 text-blue-400" aria-hidden="true" />
            <h2 className="font-display mt-4 text-lg font-semibold text-zinc-100">
              Telegram
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              Community updates and prompt discussions
            </p>
            <p className="mt-4 font-mono text-sm text-zinc-100">
              @aiprompthubhan
            </p>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <a
              href="https://t.me/aiprompthubhan"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <span>Join Telegram</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => handleCopy("tg", "@aiprompthubhan")}
              aria-label="Copy Telegram handle"
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/15 px-3 text-zinc-300 cursor-pointer hover:bg-white/5"
            >
              {copiedField === "tg" ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-white/10 bg-[#111115] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-100">
              Export Full Source ZIP to Publish
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Download the complete source archive (excluding secrets), set{" "}
              <code className="font-mono text-zinc-200">GEMINI_API_KEY</code>,
              and publish on any Node.js host with{" "}
              <code className="font-mono text-zinc-200">npm run build</code>.
            </p>
          </div>
          <a
            href="/api/export-zip"
            download="ai-prompt-hub.zip"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 hover:bg-blue-500 transition-colors"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Project ZIP</span>
          </a>
        </div>
      </div>
    </div>
  );
};
