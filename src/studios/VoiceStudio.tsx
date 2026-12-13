import React, { useEffect, useRef, useState } from "react";
import {
  Volume2,
  Download,
  Mic,
  Square,
  Upload,
  Loader2,
  AlertCircle,
  Copy,
  Check,
} from "lucide-react";

interface VoiceStudioProps {
  initialPrompt?: string;
  onConsumePrompt?: () => void;
}

const VOICES = [
  { id: "Kore", note: "Balanced, clear studio narrator" },
  { id: "Puck", note: "Energetic, expressive host" },
  { id: "Charon", note: "Deep, measured documentary voice" },
  { id: "Fenrir", note: "Warm, authoritative storyteller" },
  { id: "Zephyr", note: "Light, friendly conversational voice" },
];

export const VoiceStudio: React.FC<VoiceStudioProps> = ({
  initialPrompt,
  onConsumePrompt,
}) => {
  const [tab, setTab] = useState<"tts" | "transcribe">("tts");
  const [ttsMode, setTtsMode] = useState<"single" | "dialogue">("single");
  const [text, setText] = useState(
    "Welcome to AI Prompt Hub. Pick any studio from the workspace bar, drop in your starting prompt, and export your work cleanly whenever you are ready."
  );
  const [voiceName, setVoiceName] = useState("Kore");
  const [style, setStyle] = useState("Calm, confident studio narrator");

  const [speaker2Text, setSpeaker2Text] = useState(
    "That's right, and everything runs cleanly on both desktop and Android browsers."
  );
  const [speaker2Voice, setSpeaker2Voice] = useState("Puck");
  const [speaker2Style, setSpeaker2Style] = useState("Curious, articulate co-host");

  const [ttsLoading, setTtsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Transcription state
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recording, setRecording] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    if (initialPrompt) {
      setTab("tts");
      setText(initialPrompt);
      onConsumePrompt?.();
    }
  }, [initialPrompt, onConsumePrompt]);

  const handleSynthesize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || ttsLoading) return;

    setTtsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/voice-studio/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: ttsMode,
          text,
          voiceName,
          style,
          speaker2Text,
          speaker2Voice,
          speaker2Style,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Voice synthesis failed.");

      setAudioUrl(`data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to synthesize speech."
      );
    } finally {
      setTtsLoading(false);
    }
  };

  const transcribeBlob = async (blob: Blob, mimeType: string) => {
    setTranscribing(true);
    setError(null);

    try {
      const reader = new FileReader();
      const base64: string = await new Promise((resolve, reject) => {
        reader.onload = () => {
          const result = String(reader.result || "");
          resolve(result.split(",")[1] || "");
        };
        reader.onerror = () => reject(new Error("Could not read audio file."));
        reader.readAsDataURL(blob);
      });

      const res = await fetch("/api/voice-studio/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audioBase64: base64, mimeType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transcription failed.");
      setTranscript(data.transcript || "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to transcribe audio."
      );
    } finally {
      setTranscribing(false);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    transcribeBlob(file, file.type || "audio/mp3");
  };

  const toggleRecording = async () => {
    setError(null);
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        transcribeBlob(blob, recorder.mimeType || "audio/webm");
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setError(
        "Microphone permission is required to record audio in the browser."
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Tabs */}
      <div className="inline-flex rounded-lg border border-white/10 bg-[#111115] p-1">
        <button
          type="button"
          onClick={() => setTab("tts")}
          className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
            tab === "tts"
              ? "bg-blue-600 text-white"
              : "text-zinc-400 hover:text-zinc-100"
          }`}
        >
          Text-to-Speech Studio
        </button>
        <button
          type="button"
          onClick={() => setTab("transcribe")}
          className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
            tab === "transcribe"
              ? "bg-blue-600 text-white"
              : "text-zinc-400 hover:text-zinc-100"
          }`}
        >
          Audio Transcription
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-200">
          <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {tab === "tts" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSynthesize}
            className="lg:col-span-7 space-y-5 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6"
          >
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#09090B] p-1">
              <button
                type="button"
                onClick={() => setTtsMode("single")}
                className={`min-h-[38px] rounded-md text-xs font-semibold cursor-pointer ${
                  ttsMode === "single"
                    ? "bg-blue-600 text-white"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                Single Narrator
              </button>
              <button
                type="button"
                onClick={() => setTtsMode("dialogue")}
                className={`min-h-[38px] rounded-md text-xs font-semibold cursor-pointer ${
                  ttsMode === "dialogue"
                    ? "bg-blue-600 text-white"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                Dual-Speaker Podcast
              </button>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3">
              {[
                {
                  label: "Studio Welcome",
                  mode: "single" as const,
                  text: "Welcome to AI Prompt Hub. Pick any studio from the workspace bar, drop in your starting prompt, and export your work cleanly whenever you are ready.",
                  style: "Calm, confident studio narrator",
                },
                {
                  label: "Doc Opening",
                  mode: "single" as const,
                  text: "Every great tool begins as a quiet observation. Before the first line of code is written, someone notices a pattern worth simplifying.",
                  style: "Deep documentary narrator",
                },
                {
                  label: "Podcast Intro",
                  mode: "dialogue" as const,
                  text: "Welcome back to Signal and Craft. Today we are unpacking how solo builders ship full creative studios.",
                  style: "Warm, upbeat podcast host",
                },
              ].map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    setTtsMode(tpl.mode);
                    setText(tpl.text);
                    setStyle(tpl.style);
                  }}
                  className="rounded-lg border border-white/10 bg-[#09090B] px-2.5 py-2 text-left text-xs text-zinc-300 cursor-pointer hover:border-blue-500/40 hover:text-white transition-colors"
                >
                  {tpl.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400">
                  {ttsMode === "dialogue" ? "Speaker A Script" : "Narration Script"}
                </label>
                <textarea
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    {ttsMode === "dialogue" ? "Speaker A Voice" : "Studio Voice"}
                  </label>
                  <select
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
                  >
                    {VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.id} — {v.note}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400">
                    Delivery Style Direction
                  </label>
                  <input
                    type="text"
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
                  />
                </div>
              </div>

              {ttsMode === "dialogue" && (
                <div className="space-y-4 border-t border-white/10 pt-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-400">
                      Speaker B Script
                    </label>
                    <textarea
                      rows={3}
                      value={speaker2Text}
                      onChange={(e) => setSpeaker2Text(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#09090B] p-3 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-zinc-400">
                        Speaker B Voice
                      </label>
                      <select
                        value={speaker2Voice}
                        onChange={(e) => setSpeaker2Voice(e.target.value)}
                        className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
                      >
                        {VOICES.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.id} — {v.note}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-400">
                        Speaker B Delivery Style
                      </label>
                      <input
                        type="text"
                        value={speaker2Style}
                        onChange={(e) => setSpeaker2Style(e.target.value)}
                        className="mt-2 w-full min-h-[40px] rounded-lg border border-white/15 bg-[#09090B] px-3 text-xs text-zinc-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={!text.trim() || ttsLoading}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white cursor-pointer hover:bg-blue-500 disabled:opacity-40"
            >
              {ttsLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Synthesizing WAV Audio...</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>Generate Studio Voice</span>
                </>
              )}
            </button>
          </form>

          {/* Right Audio Mastering Output */}
          <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-zinc-100">
                Audio Output (24kHz WAV)
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Generated directly via Gemini speech synthesis in uncompressed
                WAV format.
              </p>

              {audioUrl ? (
                <div className="mt-6 space-y-4 rounded-xl border border-white/10 bg-[#09090B] p-5">
                  <audio controls src={audioUrl} className="w-full" />
                  <a
                    href={audioUrl}
                    download={`ai-prompt-hub-voice-${Date.now()}.wav`}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download WAV File</span>
                  </a>
                </div>
              ) : (
                <div className="mt-8 flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#09090B] p-6 text-center">
                  <Volume2 className="h-7 w-7 text-zinc-600 mb-2" />
                  <p className="text-xs text-zinc-400">
                    Your synthesized WAV track will appear here ready to play or
                    download.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-white/10 pt-4 text-xs text-zinc-500">
              Available voices: Kore · Puck · Charon · Fenrir · Zephyr
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-zinc-100">
              Record or Upload Audio
            </h2>
            <p className="text-xs leading-relaxed text-zinc-400">
              Record directly from your Android or desktop microphone, or upload
              an MP3/WAV/WebM file for Gemini transcription.
            </p>

            <div className="grid grid-cols-1 gap-3 pt-2">
              <button
                type="button"
                onClick={toggleRecording}
                disabled={transcribing}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer transition-colors ${
                  recording
                    ? "bg-red-600 text-white hover:bg-red-500"
                    : "bg-blue-600 text-white hover:bg-blue-500"
                }`}
              >
                {recording ? (
                  <>
                    <Square className="h-4 w-4" />
                    <span>Stop &amp; Transcribe</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    <span>Record Microphone</span>
                  </>
                )}
              </button>

              <label className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#09090B] px-4 py-2.5 text-xs font-medium text-zinc-200 cursor-pointer hover:bg-white/5">
                <Upload className="h-4 w-4" />
                <span>Upload Audio File (MP3 / WAV / WebM)</span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#111115] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-lg font-semibold text-zinc-100">
                Transcript Output
              </h2>
              {transcript && (
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(transcript);
                    setCopiedTranscript(true);
                    setTimeout(() => setCopiedTranscript(false), 1600);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-200 cursor-pointer hover:bg-white/5"
                >
                  {copiedTranscript ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedTranscript ? "Copied" : "Copy"}</span>
                </button>
              )}
            </div>

            {transcribing ? (
              <div className="flex min-h-[240px] items-center justify-center gap-2 text-sm text-zinc-400">
                <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                <span>Transcribing audio...</span>
              </div>
            ) : transcript ? (
              <div className="min-h-[240px] rounded-xl border border-white/10 bg-[#09090B] p-4 text-sm leading-relaxed text-zinc-200 whitespace-pre-wrap">
                {transcript}
              </div>
            ) : (
              <div className="flex min-h-[240px] items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#09090B] p-6 text-center text-xs text-zinc-400">
                Record or upload an audio clip to view the transcript.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
