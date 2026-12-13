import React, { useEffect, useRef, useState } from "react";
import {
  Send,
  Trash2,
  Copy,
  Check,
  Download,
  AlertCircle,
} from "lucide-react";
import { ChatMessage } from "../types";

interface ChatStudioProps {
  initialPrompt?: string;
  onConsumePrompt?: () => void;
}

const PERSONAS = [
  {
    id: "assistant",
    label: "General Assistant",
    instruction:
      "You are AI Prompt Hub's core assistant. Provide clear, direct, structured answers without filler.",
  },
  {
    id: "architect",
    label: "Prompt Architect",
    instruction:
      "You are a senior prompt engineer. Help the user craft structured, reusable prompts with clear roles, constraints, and examples.",
  },
  {
    id: "developer",
    label: "Code Engineer",
    instruction:
      "You are a senior full-stack TypeScript engineer. Write clean, well-typed code with brief explanations of tradeoffs.",
  },
  {
    id: "tutor",
    label: "Editorial Tutor",
    instruction:
      "You explain complex technical and creative topics step-by-step using crisp mental models and concrete examples.",
  },
];

const STARTER_PROMPTS = [
  "Design a 7-day learning plan for mastering prompt engineering.",
  "Compare REST vs SSE streaming for building responsive AI interfaces.",
  "Write a reusable prompt template for summarizing research papers.",
];

const STORAGE_KEY = "ai_prompt_hub_chat_v1";

export const ChatStudio: React.FC<ChatStudioProps> = ({
  initialPrompt,
  onConsumePrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [personaId, setPersonaId] = useState("assistant");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const currentPersona =
    PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];

  const handleSend = async (customText?: string) => {
    const text = (customText ?? input).trim();
    if (!text || isStreaming) return;

    setError(null);
    if (!customText) setInput("");

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const assistantId = `m-${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "model",
      text: "",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages([...nextHistory, assistantMsg]);
    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          systemInstruction: currentPersona.instruction,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errData.error || `Request failed (${res.status})`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("Streaming response unavailable.");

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
            done?: boolean;
          };
          if (payload.error) {
            throw new Error(payload.error);
          }
          if (payload.text) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, text: m.text + payload.text }
                  : m
              )
            );
          }
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to generate reply.";
      setError(msg);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantId && !m.text))
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const handleExportMarkdown = () => {
    if (messages.length === 0) return;
    const md = messages
      .map(
        (m) =>
          `### ${m.role === "user" ? "User" : "AI Prompt Hub"} (${m.timestamp})\n\n${m.text}`
      )
      .join("\n\n---\n\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-prompt-hub-chat-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Sidebar Controls */}
      <aside className="lg:col-span-4 space-y-5">
        <div className="rounded-xl border border-white/10 bg-[#111115] p-5">
          <h2 className="text-sm font-semibold text-zinc-100">
            Assistant Persona
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Tailors reasoning style and response formatting.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPersonaId(p.id)}
                className={`min-h-[42px] rounded-lg border px-3.5 py-2 text-left text-xs font-medium cursor-pointer transition-colors ${
                  personaId === p.id
                    ? "border-blue-500 bg-blue-600/15 text-blue-200"
                    : "border-white/10 bg-[#09090B] text-zinc-300 hover:bg-white/5"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111115] p-5">
          <h2 className="text-sm font-semibold text-zinc-100">
            Quick Starters
          </h2>
          <div className="mt-3 flex flex-col gap-2">
            {STARTER_PROMPTS.map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => handleSend(sp)}
                disabled={isStreaming}
                className="rounded-lg border border-white/10 bg-[#09090B] p-3 text-left text-xs leading-relaxed text-zinc-300 cursor-pointer hover:border-blue-500/40 hover:text-white transition-colors disabled:opacity-50"
              >
                {sp}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <div className="lg:col-span-8 flex flex-col rounded-xl border border-white/10 bg-[#111115] min-h-[540px] max-h-[76vh]">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <p className="text-xs text-zinc-400">
            Active mode:{" "}
            <span className="font-medium text-zinc-100">
              {currentPersona.label}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportMarkdown}
              disabled={messages.length === 0}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:bg-white/5 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export MD</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              disabled={messages.length === 0 || isStreaming}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 cursor-pointer hover:bg-white/5 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center text-center px-4">
              <h3 className="font-display text-lg font-semibold text-zinc-200">
                Start a conversation
              </h3>
              <p className="mt-2 max-w-md text-sm text-zinc-400">
                Ask questions, draft technical specs, debug code, or refine
                prompts with real-time Gemini streaming.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "border border-white/10 bg-[#09090B] text-zinc-200"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-4 text-[11px] opacity-75">
                    <span>
                      {msg.role === "user" ? "You" : currentPersona.label}
                      <span className="mx-1.5" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        {msg.timestamp}
                      </span>
                    </span>
                    {msg.role === "model" && msg.text && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    )}
                  </div>
                  <div className="whitespace-pre-wrap break-words">
                    {msg.text || (isStreaming ? "Thinking..." : "")}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={endRef} />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mx-5 mb-3 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="border-t border-white/10 p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={2}
              placeholder="Ask anything or paste a prompt..."
              className="w-full resize-none rounded-lg border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer hover:bg-blue-500 disabled:opacity-40 transition-colors"
            >
              <span>{isStreaming ? "Streaming..." : "Send"}</span>
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
