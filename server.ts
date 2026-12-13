import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import JSZip from "jszip";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  apiVersion: "v1beta",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

function requireApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        "Gemini API key is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets.",
    });
    return false;
  }
  return true;
}

function parseGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message:
        "Invalid or unauthorized Gemini API key. Please verify GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message:
        "Rate limit or quota reached on your Gemini API key. Please wait a moment and try again.",
    };
  }
  if (raw.includes("NOT_FOUND") || raw.includes("404")) {
    return {
      status: 404,
      message: `Requested Gemini model was not found: ${raw}`,
    };
  }
  return {
    status: 500,
    message: raw || "Unexpected Gemini API error.",
  };
}

const app = express();
app.use(express.json({ limit: "25mb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true, configured: Boolean(process.env.GEMINI_API_KEY) });
});

// 1. AI Chat (Streaming SSE via gemini-4-hydrogen)
app.post("/api/chat", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { messages, systemInstruction } = req.body as {
    messages?: Array<{ role: "user" | "model"; text: string }>;
    systemInstruction?: string;
  };

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "Please provide at least one message." });
    return;
  }

  const latestMessage = messages[messages.length - 1];
  if (!latestMessage?.text?.trim()) {
    res.status(400).json({ error: "Message text cannot be empty." });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const chat = ai.chats.create({
      model: "gemini-4-hydrogen",
      history,
      config: {
        systemInstruction:
          systemInstruction ||
          "You are AI Prompt Hub's core assistant. Provide clear, structured, accurate, and practical answers.",
      },
    });

    const stream = await chat.sendMessageStream({
      message: latestMessage.text,
    });

    for await (const chunk of stream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.write(`data: ${JSON.stringify({ error: parsed.message })}\n\n`);
    res.end();
  }
});

// 2. AI Image Studio (Custom SVG Vector Artwork & Visual Prompt Engineering via gemini-4-hydrogen)
app.post("/api/image-studio", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { prompt, style, aspectRatio, mode } = req.body as {
    prompt?: string;
    style?: string;
    aspectRatio?: string;
    mode?: "svg" | "prompt";
  };

  if (!prompt?.trim()) {
    res.status(400).json({ error: "Please enter an image concept or prompt." });
    return;
  }

  const dimensions =
    aspectRatio === "16:9"
      ? { w: 1280, h: 720 }
      : aspectRatio === "9:16"
        ? { w: 720, h: 1280 }
        : aspectRatio === "4:3"
          ? { w: 1024, h: 768 }
          : { w: 1024, h: 1024 };

  try {
    if (mode === "prompt") {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: `Transform this visual idea into a professional image generation prompt package.
Idea: ${prompt}
Requested aesthetic style: ${style || "Editorial Futuristic"}
Target aspect ratio: ${aspectRatio || "1:1"}`,
        config: {
          systemInstruction:
            "You are a senior visual director and image prompt engineer. Produce crisp, concrete camera, lighting, composition, and material details.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              enhancedPrompt: { type: Type.STRING },
              negativePrompt: { type: Type.STRING },
              cameraAndLens: { type: Type.STRING },
              lightingSetup: { type: Type.STRING },
              colorPalette: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              variations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "enhancedPrompt",
              "negativePrompt",
              "cameraAndLens",
              "lightingSetup",
              "colorPalette",
              "variations",
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || "{}");
      res.json({ mode: "prompt", ...parsed });
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Design a rich, layered, gallery-grade SVG artwork for:
Subject: ${prompt}
Visual Style: ${style || "Geometric Futuristic"}
Canvas viewBox: 0 0 ${dimensions.w} ${dimensions.h}

Requirements for svgMarkup:
- Must be a complete valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dimensions.w} ${dimensions.h}" width="100%" height="100%"> element.
- Include <defs> with linearGradient, radialGradient, and subtle glow/blur filters where helpful.
- Compose 15 to 40 intentional vector shapes (paths, circles, polygons, rects, lines) with layered depth, architectural lighting, and atmospheric composition filling the entire viewBox.
- Do not include <script> tags or external image hrefs.`,
      config: {
        systemInstruction:
          "You are an expert generative vector artist and visual director. Output valid, clean, visually striking SVG markup with rich gradients and balanced composition.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            svgMarkup: { type: Type.STRING },
            enhancedPrompt: { type: Type.STRING },
            artDirectionNotes: { type: Type.STRING },
            colorPalette: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "title",
            "svgMarkup",
            "enhancedPrompt",
            "artDirectionNotes",
            "colorPalette",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      mode: "svg",
      width: dimensions.w,
      height: dimensions.h,
      ...parsed,
    });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 3. AI Video Studio (Storyboard, Director Script & Motion Canvas Blueprint via gemini-4-hydrogen)
app.post("/api/video-studio", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { concept, style, aspectRatio, durationSec } = req.body as {
    concept?: string;
    style?: string;
    aspectRatio?: string;
    durationSec?: number;
  };

  if (!concept?.trim()) {
    res.status(400).json({ error: "Please enter a video concept or story." });
    return;
  }

  try {
    const targetDuration = Number(durationSec) || 15;
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Create a cohesive multi-scene video storyboard and director package.
Concept: ${concept}
Visual Style: ${style || "Cinematic Anamorphic"}
Aspect Ratio: ${aspectRatio || "16:9"}
Total Duration: ${targetDuration} seconds (split cleanly across 4 to 5 scenes whose durations sum to ${targetDuration}s).`,
      config: {
        systemInstruction:
          "You are a film director and cinematographer. Generate vivid, concrete shot descriptions, camera movements, hex color grades, voiceover narration, and production-ready video generation prompts.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            logline: { type: Type.STRING },
            masterVideoPrompt: { type: Type.STRING },
            musicCue: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  durationSec: { type: Type.NUMBER },
                  shotType: { type: Type.STRING },
                  cameraMovement: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  voiceoverLine: { type: Type.STRING },
                  paletteHex: { type: Type.STRING },
                  accentHex: { type: Type.STRING },
                },
                required: [
                  "sceneNumber",
                  "durationSec",
                  "shotType",
                  "cameraMovement",
                  "visualDescription",
                  "voiceoverLine",
                  "paletteHex",
                  "accentHex",
                ],
              },
            },
          },
          required: [
            "title",
            "logline",
            "masterVideoPrompt",
            "musicCue",
            "scenes",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 4. AI Photo Editor (Multimodal Vision Analysis & One-Click Color Grade via gemini-4-hydrogen)
app.post("/api/photo-analyze", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { imageBase64, mimeType, goal } = req.body as {
    imageBase64?: string;
    mimeType?: string;
    goal?: string;
  };

  if (!imageBase64 || !mimeType) {
    res.status(400).json({ error: "Please provide an image to analyze." });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          {
            text: `Analyze this photograph as a senior colorist and photo editor.
Editing Goal: ${goal || "Balanced editorial enhancement with crisp contrast and natural color"}.
Return concrete slider values in these ranges:
- brightness: 60 to 150 (100 = neutral)
- contrast: 60 to 160 (100 = neutral)
- saturate: 0 to 180 (100 = neutral)
- warmth: -40 to 40 (0 = neutral)
- vignette: 0 to 80 (0 = none)
- sharpen: 0 to 100 (0 = none)`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            critique: { type: Type.STRING },
            suggestedCaption: { type: Type.STRING },
            altText: { type: Type.STRING },
            presetName: { type: Type.STRING },
            adjustments: {
              type: Type.OBJECT,
              properties: {
                brightness: { type: Type.NUMBER },
                contrast: { type: Type.NUMBER },
                saturate: { type: Type.NUMBER },
                warmth: { type: Type.NUMBER },
                vignette: { type: Type.NUMBER },
                sharpen: { type: Type.NUMBER },
              },
              required: [
                "brightness",
                "contrast",
                "saturate",
                "warmth",
                "vignette",
                "sharpen",
              ],
            },
          },
          required: [
            "critique",
            "suggestedCaption",
            "altText",
            "presetName",
            "adjustments",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 4B. AI Photo Destination Transform (People Photo -> Destination Photo Grade & Video Prompt)
app.post("/api/photo-destination", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { imageBase64, mimeType, destinationPrompt } = req.body as {
    imageBase64?: string;
    mimeType?: string;
    destinationPrompt?: string;
  };

  if (!imageBase64 || !mimeType) {
    res.status(400).json({ error: "Please upload a photo first." });
    return;
  }

  const targetDestination =
    destinationPrompt?.trim() ||
    "Golden hour Parisian terrace overlooking the Eiffel Tower";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64,
            },
          },
          {
            text: `You are an editorial portrait retoucher and travel cinematographer.
Inspect the person or subject in this uploaded photo and match them to this requested destination:
Destination / Look: ${targetDestination}

Return:
1. destinationTitle: short 2-4 word destination title
2. subjectSummary: 1 sentence describing the person/subject in the uploaded photo so prompts preserve their look
3. readyPhotoPrompt: a complete photorealistic image prompt placing the exact person/subject from the photo into the destination with matching lighting and wardrobe harmony
4. readyVideoPrompt: a complete 15-second cinematic video prompt animating the person in that destination (camera movement, ambient motion, lighting)
5. atmosphereHex: 1 hex color (#RRGGBB) representing the destination's ambient light tint
6. captionOverlay: short 4-8 word travel/editorial subtitle
7. adjustments: exact color-grade slider values matching the destination mood:
   - brightness (70 to 140, 100 neutral)
   - contrast (80 to 150, 100 neutral)
   - saturate (40 to 160, 100 neutral)
   - warmth (-35 to 35, 0 neutral)
   - vignette (0 to 65)
   - sharpen (0 to 80)`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            destinationTitle: { type: Type.STRING },
            subjectSummary: { type: Type.STRING },
            readyPhotoPrompt: { type: Type.STRING },
            readyVideoPrompt: { type: Type.STRING },
            atmosphereHex: { type: Type.STRING },
            captionOverlay: { type: Type.STRING },
            adjustments: {
              type: Type.OBJECT,
              properties: {
                brightness: { type: Type.NUMBER },
                contrast: { type: Type.NUMBER },
                saturate: { type: Type.NUMBER },
                warmth: { type: Type.NUMBER },
                vignette: { type: Type.NUMBER },
                sharpen: { type: Type.NUMBER },
              },
              required: [
                "brightness",
                "contrast",
                "saturate",
                "warmth",
                "vignette",
                "sharpen",
              ],
            },
          },
          required: [
            "destinationTitle",
            "subjectSummary",
            "readyPhotoPrompt",
            "readyVideoPrompt",
            "atmosphereHex",
            "captionOverlay",
            "adjustments",
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 5. AI Writing Studio (Streaming SSE via gemini-4-hydrogen)
app.post("/api/writing-studio", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { topic, format, tone, length, audience, existingDraft } = req.body as {
    topic?: string;
    format?: string;
    tone?: string;
    length?: string;
    audience?: string;
    existingDraft?: string;
  };

  if (!topic?.trim() && !existingDraft?.trim()) {
    res.status(400).json({ error: "Please provide a topic or draft to work on." });
    return;
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const prompt = existingDraft?.trim()
      ? `Rewrite and elevate the following draft.
Format: ${format || "Editorial Article"}
Tone: ${tone || "Clear & Authoritative"}
Length Target: ${length || "Medium (~450 words)"}
Target Audience: ${audience || "General Readers"}
Instructions / Topic: ${topic || "Improve clarity, flow, and impact."}

Draft:
${existingDraft}`
      : `Write a publication-ready piece on the following brief.
Topic: ${topic}
Format: ${format || "Blog Post"}
Tone: ${tone || "Editorial & Crisp"}
Length Target: ${length || "Medium (~450 words)"}
Target Audience: ${audience || "General Readers"}

Deliver clean Markdown with clear headings where appropriate and zero filler.`;

    const stream = await ai.models.generateContentStream({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are a senior editorial writer and content strategist. Avoid clichés and generic fluff; write with precision, strong verbs, and clear structure.",
      },
    });

    for await (const chunk of stream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.write(`data: ${JSON.stringify({ error: parsed.message })}\n\n`);
    res.end();
  }
});

// 6A. AI Voice Studio - Text-to-Speech (gemini-3.8-flash-lite-tts & gemini-3.8-flash-tts)
app.post("/api/voice-studio/tts", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const {
    mode,
    text,
    voiceName,
    style,
    speaker2Text,
    speaker2Voice,
    speaker2Style,
  } = req.body as {
    mode?: "single" | "dialogue";
    text?: string;
    voiceName?: string;
    style?: string;
    speaker2Text?: string;
    speaker2Voice?: string;
    speaker2Style?: string;
  };

  if (!text?.trim()) {
    res.status(400).json({ error: "Please enter text to synthesize." });
    return;
  }

  try {
    if (mode === "dialogue" && speaker2Text?.trim()) {
      const response = await ttsAi.models.generateContent({
        model: "gemini-3.8-flash-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Speaker A: ${text.trim()}`,
                speechMetadata: {
                  speaker: "Speaker A",
                  style: style || "Clear, warm host",
                },
              } as never,
              {
                text: `Speaker B: ${speaker2Text.trim()}`,
                speechMetadata: {
                  speaker: "Speaker B",
                  style: speaker2Style || "Curious, articulate guest",
                },
              } as never,
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: [
                {
                  speaker: "Speaker A",
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: voiceName || "Puck" },
                  },
                },
                {
                  speaker: "Speaker B",
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: speaker2Voice || "Kore" },
                  },
                },
              ],
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: "No audio returned from Gemini TTS." });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: "audio/wav" });
      return;
    }

    const response = await ttsAi.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: text.trim(),
              speechMetadata: {
                style: style || "Clear, natural studio narrator",
              },
            } as never,
          ],
        },
      ],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voiceName || "Kore" },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: "No audio returned from Gemini TTS." });
      return;
    }

    res.json({ audioBase64: base64Audio, mimeType: "audio/wav" });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 6B. AI Voice Studio - Audio Transcription (gemini-3.5-transcribe)
app.post(
  "/api/voice-studio/transcribe",
  async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;

    const { audioBase64, mimeType, prompt } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      prompt?: string;
    };

    if (!audioBase64 || !mimeType) {
      res.status(400).json({ error: "Please provide an audio file to transcribe." });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: audioBase64,
              },
            },
            {
              text:
                prompt ||
                "Transcribe this audio accurately with clear punctuation and paragraph breaks.",
            },
          ],
        },
      });

      res.json({ transcript: response.text || "" });
    } catch (err) {
      const parsed = parseGeminiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
  }
);

// 7. AI Browsing (Google Search Grounding & URL Context via gemini-4-hydrogen)
app.post("/api/browsing", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { mode, query, url } = req.body as {
    mode?: "search" | "url";
    query?: string;
    url?: string;
  };

  if (mode === "url") {
    if (!url?.trim()) {
      res.status(400).json({ error: "Please enter a valid URL to analyze." });
      return;
    }
    try {
      const normalizedUrl =
        url.startsWith("http://") || url.startsWith("https://")
          ? url.trim()
          : `https://${url.trim()}`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: query?.trim()
          ? `Using ${normalizedUrl}, answer the following: ${query.trim()}`
          : `Provide a thorough, well-structured summary and key takeaways of ${normalizedUrl}`,
        config: {
          tools: [{ urlContext: {} }],
        },
      });

      res.json({
        answer: response.text || "",
        sources: [{ title: normalizedUrl, uri: normalizedUrl }],
        searchQueries: [],
      });
    } catch (err) {
      const parsed = parseGeminiError(err);
      res.status(parsed.status).json({ error: parsed.message });
    }
    return;
  }

  if (!query?.trim()) {
    res.status(400).json({ error: "Please enter a web research query." });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: query.trim(),
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const grounding = response.candidates?.[0]?.groundingMetadata;
    const chunks = grounding?.groundingChunks || [];
    const sources: Array<{ title: string; uri: string }> = [];
    const seen = new Set<string>();

    for (const chunk of chunks) {
      const web = chunk.web;
      if (web?.uri && !seen.has(web.uri)) {
        seen.add(web.uri);
        sources.push({
          title: web.title || web.uri,
          uri: web.uri,
        });
      }
    }

    res.json({
      answer: response.text || "",
      sources,
      searchQueries: grounding?.webSearchQueries || [],
    });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 8. AI Prompt Library Enhancer (gemini-4-hydrogen)
app.post("/api/prompt-enhance", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { prompt, category, goal } = req.body as {
    prompt?: string;
    category?: string;
    goal?: string;
  };

  if (!prompt?.trim()) {
    res.status(400).json({ error: "Please provide a prompt to optimize." });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Optimize and upgrade this prompt for maximum clarity, structure, and output quality.
Category: ${category || "General"}
User Goal: ${goal || "Make it sharper, structured, and reusable with clear placeholders."}
Original Prompt:
${prompt}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            enhancedPrompt: { type: Type.STRING },
            variables: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            usageTips: { type: Type.STRING },
          },
          required: ["enhancedPrompt", "variables", "usageTips"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 8B. AI Prompt Library Generator (Create Short or Long Template via gemini-4-hydrogen)
app.post("/api/prompt-generate", async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { goal, category, length } = req.body as {
    goal?: string;
    category?: string;
    length?: "short" | "long";
  };

  if (!goal?.trim()) {
    res.status(400).json({ error: "Please describe what you want the prompt to do." });
    return;
  }

  const targetLength = length === "short" ? "short" : "long";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Create a reusable prompt template for AI Prompt Hub.
User Goal: ${goal}
Category: ${category || "Chat & Code"}
Length Style: ${
        targetLength === "short"
          ? "Short (concise 1 to 2 sentences under 35 words, crisp and punchy)"
          : "Long (detailed multi-part structured mega-prompt 80 to 160 words with role, steps, and constraints)"
      }
Include clear [Placeholder Variables] in square brackets where user input belongs.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            prompt: { type: Type.STRING },
          },
          required: ["title", "summary", "prompt"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ length: targetLength, ...parsed });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message });
  }
});

// 9. Direct Project ZIP Export (excludes secrets, node_modules, dist)
const ZIP_EXCLUDED_DIRS = new Set([
  "node_modules",
  "dist",
  ".git",
  ".next",
  ".aistudio",
  ".cache",
  "tmp",
]);
const ZIP_ALLOWED_DOTFILES = new Set([".env.example", ".gitignore"]);

function appendDirToZip(zip: JSZip, rootDir: string, currentDir: string) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (ZIP_EXCLUDED_DIRS.has(entry.name) || entry.name.startsWith(".")) {
        continue;
      }
      appendDirToZip(zip, rootDir, path.join(currentDir, entry.name));
      continue;
    }
    if (!entry.isFile()) continue;
    if (entry.name.startsWith(".") && !ZIP_ALLOWED_DOTFILES.has(entry.name)) {
      continue;
    }
    if (entry.name.endsWith(".log") || entry.name === "bun.lock") {
      continue;
    }
    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).split(path.sep).join("/");
    zip.file(relPath, fs.readFileSync(fullPath));
  }
}

app.get("/api/export-zip", async (_req: Request, res: Response) => {
  try {
    const zip = new JSZip();
    appendDirToZip(zip, __dirname, __dirname);
    const buffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });
    res.setHeader("Content-Type", "application/zip");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="ai-prompt-hub.zip"'
    );
    res.setHeader("Content-Length", String(buffer.length));
    res.send(buffer);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Failed to create ZIP export.",
    });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Prompt Hub server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
