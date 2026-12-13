import React, { useEffect, useState } from "react";
import {
  Search,
  Globe,
  ExternalLink,
  Loader2,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";

interface BrowsingStudioProps {
  initialPrompt?: string;
  onConsumePrompt?: () => void;
}

interface SourceLink {
  title: string;
  uri: string;
}

const SAMPLE_QUERIES = [
  "Latest open-source web development frameworks and browser WebGPU updates",
  "Best free-tier tools for hosting static and full-stack Node.js web apps",
  "Current accessibility guidelines for mobile touch target sizing",
];

export const BrowsingStudio: React.FC<BrowsingStudioProps> = ({
  initialPrompt,
  onConsumePrompt,
}) => {
  const [mode, setMode] = useState<"search" | "url">("search");
  const [query, setQuery] = useState(SAMPLE_QUERIES[0]);
  const [url, setUrl] = useState("https://react.dev");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<SourceLink[]>([]);
  const [searchQueries, setSearchQueries] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialPrompt) {
      setMode("search");
      setQuery(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  const handleBrowse = async (e?: React.FormEvent, overrideQuery?: string) => {
    e?.preventDefault();
    const activeQuery = overrideQuery ?? query;
    if (mode === "search" && !activeQuery.trim()) return;
    if (mode === "url" && !url.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/browsing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          query: activeQuery,
          url: mode === "url" ? url : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Web research failed.");
      setAnswer(data.answer || "");
      setSources(data.sources || []);
      setSearchQueries(data.searchQueries || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to browse web.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Query / URL Controls */}
      <form
        onSubmit={(e) => handleBrowse(e)}
        className="lg:col-span-5 space-y-5 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6"
      >
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#09090B] p-1">
          <button
            type="button"
            onClick={() => setMode("search")}
            className={`min-h-[38px] rounded-md text-xs font-semibold cursor-pointer ${
              mode === "search"
                ? "bg-blue-600 text-white"
                : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            Live Web Search
          </button>
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`min-h-[38px] rounded-md text-xs font-semibold cursor-pointer ${
              mode === "url"
                ? "bg-blue-600 text-white"
                : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            Analyze Webpage URL
          </button>
        </div>

        {mode === "url" && (
          <div>
            <label
              htmlFor="browse-url"
              className="block text-xs font-medium text-zinc-400"
            >
              Target Webpage URL
            </label>
            <input
              id="browse-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/article"
              className="mt-2 w-full min-h-[42px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs font-mono text-zinc-100 focus:border-blue-500 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="browse-query"
            className="block text-xs font-medium text-zinc-400"
          >
            {mode === "search"
              ? "Research Question"
              : "Specific Question About This Page (Optional)"}
          </label>
          <textarea
            id="browse-query"
            rows={4}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === "search"
                ? "Ask a live web question requiring citations..."
                : "Summarize key takeaways, pricing, or release notes..."
            }
            className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {mode === "search" && (
          <div>
            <p className="text-xs font-medium text-zinc-400 mb-2">
              Sample Research Prompts
            </p>
            <div className="space-y-2">
              {SAMPLE_QUERIES.map((sq) => (
                <button
                  key={sq}
                  type="button"
                  onClick={() => {
                    setQuery(sq);
                    handleBrowse(undefined, sq);
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#09090B] p-2.5 text-left text-xs text-zinc-300 cursor-pointer hover:border-blue-500/40 hover:text-white"
                >
                  {sq}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-40"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Searching Web...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              <span>{mode === "search" ? "Search & Synthesize" : "Read & Summarize URL"}</span>
            </>
          )}
        </button>
      </form>

      {/* Right Research Output & Citations */}
      <div className="lg:col-span-7 space-y-5">
        <div className="rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6 min-h-[440px]">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3.5 mb-4">
            <h2 className="font-display text-lg font-semibold text-zinc-100">
              Grounded Synthesis
            </h2>
            {answer && (
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(answer);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300 cursor-pointer hover:bg-white/5"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            )}
          </div>

          {answer ? (
            <div className="space-y-6">
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                {answer}
              </div>

              {searchQueries.length > 0 && (
                <div className="border-t border-white/10 pt-4">
                  <p className="text-xs font-medium text-zinc-500">
                    Queries executed: {searchQueries.join(" · ")}
                  </p>
                </div>
              )}

              {sources.length > 0 && (
                <div className="border-t border-white/10 pt-4">
                  <h3 className="text-xs font-semibold text-zinc-300 mb-3">
                    Cited Sources ({sources.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {sources.map((src, i) => (
                      <a
                        key={`${src.uri}-${i}`}
                        href={src.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#09090B] px-3 py-2.5 text-xs text-zinc-300 hover:border-blue-500/50 hover:text-white transition-colors"
                      >
                        <span className="truncate">{src.title}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center px-6">
              <Globe className="h-8 w-8 text-zinc-600 mb-3" />
              <h3 className="font-display text-lg font-semibold text-zinc-200">
                AI Web Research &amp; Page Reader
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-zinc-400">
                Run live Google Search-grounded queries with verified citations
                or extract structured summaries from any public URL.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
