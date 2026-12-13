import React, { useEffect, useState } from "react";
import {
  Copy,
  Check,
  Download,
  Loader2,
  AlertCircle,
  PenLine,
} from "lucide-react";

interface WritingStudioProps {
  initialPrompt?: string;
  onConsumePrompt?: () => void;
}

const FORMATS = [
  "Blog Article",
  "Product Copy",
  "Newsletter",
  "Social Thread",
  "Email Campaign",
  "YouTube Script",
  "Rewrite & Polish",
];

const TONES = [
  "Editorial & Crisp",
  "Conversational",
  "Executive Brief",
  "Persuasive",
];

const LENGTHS = ["Short (~200 words)", "Medium (~450 words)", "Long (~900 words)"];

export const WritingStudio: React.FC<WritingStudioProps> = ({
  initialPrompt,
  onConsumePrompt,
}) => {
  const [topic, setTopic] = useState(
    "How integrated AI studios reduce context switching for solo creators and small product teams"
  );
  const [format, setFormat] = useState(FORMATS[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [length, setLength] = useState(LENGTHS[1]);
  const [audience, setAudience] = useState("Designers, writers, and builders");
  const [existingDraft, setExistingDraft] = useState("");
  const [output, setOutput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialPrompt) {
      setTopic(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  const wordCount = output.trim() ? output.trim().split(/\s+/).length : 0;
  const charCount = output.length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!topic.trim() && !existingDraft.trim()) || isStreaming) return;

    setIsStreaming(true);
    setError(null);
    setOutput("");

    try {
      const res = await fetch("/api/writing-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          format,
          tone,
          length,
          audience,
          existingDraft,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errData.error || `Request failed (${res.status})`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("Streaming unavailable.");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const event of events) {
          const line = event.trim();
          if (!line.startsWith("data:")) continue;
          const payload = JSON.parse(line.slice(5).trim()) as {
            text?: string;
            error?: string;
          };
          if (payload.error) throw new Error(payload.error);
          if (payload.text) {
            setOutput((prev) => prev + payload.text);
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate draft."
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-prompt-hub-draft-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Brief Controls */}
      <form
        onSubmit={handleGenerate}
        className="lg:col-span-5 space-y-5 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6"
      >
        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Brief Templates
          </label>
          <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
            {[
              {
                label: "Launch Essay",
                topic: "Announcing an integrated AI studio platform built to eliminate tab-switching for solo creators",
                format: "Blog Article",
                tone: "Editorial & Crisp",
              },
              {
                label: "Weekly Digest",
                topic: "Three practical multimodal AI workflows designers and developers are using in production",
                format: "Newsletter",
                tone: "Conversational",
              },
              {
                label: "Landing Copy",
                topic: "Conversion-focused homepage copy for an all-in-one prompt library and creative suite",
                format: "Product Copy",
                tone: "Persuasive",
              },
            ].map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setTopic(tpl.topic);
                  setFormat(tpl.format);
                  setTone(tpl.tone);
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
            htmlFor="write-topic"
            className="block text-xs font-medium text-zinc-400"
          >
            Topic or Writing Brief
          </label>
          <textarea
            id="write-topic"
            rows={3}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Describe the core angle, thesis, or goal..."
            className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400">
            Format
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {FORMATS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  format === f
                    ? "border-blue-500 bg-blue-600/15 text-blue-200"
                    : "border-white/10 bg-[#09090B] text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Length
            </label>
            <select
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
            >
              {LENGTHS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="write-audience"
            className="block text-xs font-medium text-zinc-400"
          >
            Target Audience
          </label>
          <input
            id="write-audience"
            type="text"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] px-3 py-2 text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="write-draft"
            className="block text-xs font-medium text-zinc-400"
          >
            Optional Existing Draft to Rewrite
          </label>
          <textarea
            id="write-draft"
            rows={3}
            value={existingDraft}
            onChange={(e) => setExistingDraft(e.target.value)}
            placeholder="Paste rough notes or an existing draft to polish..."
            className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-xs text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={(!topic.trim() && !existingDraft.trim()) || isStreaming}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-40 transition-colors"
        >
          {isStreaming ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Writing...</span>
            </>
          ) : (
            <span>
              {existingDraft.trim() ? "Rewrite & Polish Draft" : "Generate Draft"}
            </span>
          )}
        </button>
      </form>

      {/* Right Editorial Canvas */}
      <div className="lg:col-span-7 flex flex-col rounded-xl border border-white/10 bg-[#111115] min-h-[540px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div className="font-mono text-xs text-zinc-400 tabular-nums">
            {wordCount} words · {charCount} chars · ~{readMinutes} min read
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:bg-white/5 disabled:opacity-40"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!output}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export MD</span>
            </button>
          </div>
        </div>

        <div className="flex-1 p-5 sm:p-6">
          {output ? (
            <textarea
              value={output}
              onChange={(e) => setOutput(e.target.value)}
              rows={20}
              className="h-full min-h-[440px] w-full resize-none rounded-lg border border-white/10 bg-[#09090B] p-4 text-sm leading-relaxed text-zinc-200 focus:border-blue-500 focus:outline-none"
            />
          ) : (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center px-6">
              <PenLine className="h-8 w-8 text-zinc-600 mb-3" />
              <h3 className="font-display text-lg font-semibold text-zinc-200">
                Editorial Writing Canvas
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-zinc-400">
                Configure your format, tone, and audience on the left to
                stream publication-ready prose you can edit and export inline.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
