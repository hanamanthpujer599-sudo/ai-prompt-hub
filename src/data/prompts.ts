import { PromptCategoryMeta, PromptItem, StudioMeta } from "../types";
import { LONG_PROMPTS, SHORT_PROMPTS } from "./extraPrompts";

export const HERO_IMAGE = "/src/assets/images/hero_ai_hub_1797129660875.jpg";
export const SAMPLE_PHOTO_IMAGE =
  "/src/assets/images/studio_photo_sample_1797129662271.jpg";

export const PROMPT_CATEGORY_PAGES: PromptCategoryMeta[] = [
  {
    slug: "all",
    category: "All",
    title: "All Prompt Templates",
    description:
      "Browse 120+ reusable prompt blueprints across short quick-run prompts and deep long-form mega-prompts.",
    tip: "Click any prompt card to open its dedicated detail page with interactive variable inputs.",
  },
  {
    slug: "short",
    category: "Short",
    title: "Short Quick-Run Prompts (50+)",
    description:
      "Crisp, fast 1–2 line prompts built for rapid iteration, quick summaries, vector concepts, and instant answers.",
    tip: "Short prompts work best when you want rapid output without heavy constraints.",
  },
  {
    slug: "long",
    category: "Long",
    title: "Long Mega-Prompts (50+)",
    description:
      "Deep, multi-part frameworks defining persona, step-by-step structure, edge cases, and publication-grade deliverables.",
    tip: "Use the Prompt Detail page to fill bracketed [Variables] before launching in a studio.",
  },
  {
    slug: "saved",
    category: "Saved",
    title: "Saved & Custom Prompts",
    description:
      "Your bookmarked favorites and custom-authored prompt templates stored locally in your browser for instant reuse.",
    tip: "Export or import your saved library anytime as a portable JSON file.",
  },
  {
    slug: "chat-code",
    category: "Chat & Code",
    title: "Chat & Engineering Prompts",
    description:
      "Structured reasoning templates for architecture reviews, root-cause debugging, product specifications, and systems analysis.",
    tip: "Include concrete constraints, target language, or failure symptoms inside placeholders.",
  },
  {
    slug: "image",
    category: "Image",
    title: "AI Image & Vector Prompts",
    description:
      "Art-directed compositions specifying lighting, geometry, color harmony, and camera framing for vector and raster workflows.",
    tip: "Pair a clear subject with one lighting direction and at most three material textures.",
  },
  {
    slug: "video",
    category: "Video",
    title: "AI Video Direction Prompts",
    description:
      "Multi-scene shot blueprints with pacing, camera movement, lens choices, and narration structure for the Video Studio.",
    tip: "Anchor each scene with a distinct camera movement such as dolly-in, pan, or static wide.",
  },
  {
    slug: "photo",
    category: "Photo",
    title: "Photo Retouching & Grade Prompts",
    description:
      "Colorist direction prompts for guiding Gemini Vision critiques and one-click Canvas grading presets.",
    tip: "Describe mood, shadow contrast, and temperature balance rather than vague adjectives.",
  },
  {
    slug: "writing",
    category: "Writing",
    title: "Editorial & Writing Prompts",
    description:
      "Publication-grade briefs for launch essays, engineering newsletters, landing page copy, and crisp scripts.",
    tip: "Specify target audience and forbidden clichés to keep drafts sharp and human.",
  },
  {
    slug: "voice",
    category: "Voice",
    title: "Voice & Audio Script Prompts",
    description:
      "Paced narration scripts and dual-speaker podcast openers crafted for natural speech synthesis and breathing rhythm.",
    tip: "Use short sentences and natural punctuation so synthesized speech breathes cleanly.",
  },
  {
    slug: "browsing",
    category: "Browsing",
    title: "Web Research & Browsing Prompts",
    description:
      "Citation-focused search briefs and documentation extraction templates for live web grounding.",
    tip: "Ask for source-backed comparisons, release dates, and concrete migration checklists.",
  },
];

export const STUDIOS: StudioMeta[] = [
  {
    id: "chat",
    index: "01",
    name: "AI Chat",
    shortLabel: "Chat",
    category: "Reasoning · Streaming Assistant",
    description:
      "Multi-turn conversational workspace with role personas, live token streaming, and clean Markdown export.",
    capabilitySummary: "4 Built-in Personas · Streaming SSE",
  },
  {
    id: "image",
    index: "02",
    name: "AI Image Studio",
    shortLabel: "Image",
    category: "Vector Art · Visual Prompts",
    description:
      "Generate layered SVG illustrations with instant PNG export or architect precision prompts for image models.",
    capabilitySummary: "SVG + PNG Export · Prompt Engineer",
    image: "/src/assets/images/studio_image_art_1797129662550.jpg",
  },
  {
    id: "video",
    index: "03",
    name: "AI Video Studio",
    shortLabel: "Video",
    category: "Storyboards · Motion Preview",
    description:
      "Direct multi-scene video storyboards with camera notes, voiceover scripts, and real-time WebM canvas previews.",
    capabilitySummary: "Scene Timeline · WebM Capture",
    image: "/src/assets/images/studio_video_cinema_1797129663741.jpg",
  },
  {
    id: "photo",
    index: "04",
    name: "AI Photo Editor",
    shortLabel: "Photo",
    category: "Canvas Grading · 1-Click Destination",
    description:
      "Upload any portrait or photo, apply 1-click destination looks with Gemini Vision, or animate directly into video.",
    capabilitySummary: "1-Click Destination · Video Handoff",
    image: SAMPLE_PHOTO_IMAGE,
  },
  {
    id: "writing",
    index: "05",
    name: "AI Writing Studio",
    shortLabel: "Writing",
    category: "Editorial · Draft Polishing",
    description:
      "Stream articles, campaign emails, product copy, and scripts with exact tone, length, and audience controls.",
    capabilitySummary: "7 Formats · Live Word Metrics",
  },
  {
    id: "voice",
    index: "06",
    name: "AI Voice Studio",
    shortLabel: "Voice",
    category: "Speech Synthesis · Transcription",
    description:
      "Synthesize single-speaker narration or dual-speaker podcasts in WAV format, and transcribe uploaded audio.",
    capabilitySummary: "5 Studio Voices · Audio Transcribe",
    image: "/src/assets/images/studio_voice_acoustics_1797129664302.jpg",
  },
  {
    id: "browsing",
    index: "07",
    name: "AI Browsing",
    shortLabel: "Browsing",
    category: "Search Grounding · URL Reader",
    description:
      "Ask live web-grounded research questions with clickable source citations or summarize any webpage URL.",
    capabilitySummary: "Live Citations · Page Extraction",
  },
  {
    id: "library",
    index: "08",
    name: "AI Prompt Library",
    shortLabel: "Library",
    category: "Curated Templates · Optimizer",
    description:
      "Browse 120+ short and long prompts, generate custom templates with AI, and launch directly into any studio.",
    capabilitySummary: "120+ Templates · AI Generator",
  },
];

const BASE_CURATED_PROMPTS: PromptItem[] = [
  {
    id: "chat-arch-review",
    title: "Full-Stack Architecture Reviewer",
    category: "Chat & Code",
    targetTool: "chat",
    length: "long",
    summary:
      "Evaluate system bottlenecks, database indexing, and API security tradeoffs.",
    prompt:
      "Act as a principal systems engineer. Review the architecture below for single points of failure, latency bottlenecks, and security gaps. Return a prioritized table with Impact, Effort, and Concrete Fix for each finding:\n\n[Paste architecture or stack details]",
  },
  {
    id: "chat-debug-root",
    title: "Root-Cause Debugger",
    category: "Chat & Code",
    targetTool: "chat",
    length: "long",
    summary:
      "Isolate reproduction steps and edge cases before writing a single line of patch code.",
    prompt:
      "Analyze this bug report and stack trace. First list the 3 most plausible root causes ranked by probability, then specify the minimal diagnostic check to confirm the true cause, and finally provide a clean, typed fix:\n\n[Paste error log]",
  },
  {
    id: "chat-product-spec",
    title: "One-Page Product Spec",
    category: "Chat & Code",
    targetTool: "chat",
    length: "long",
    summary:
      "Convert a rough product idea into user stories, scope boundaries, and acceptance criteria.",
    prompt:
      "Turn this rough feature idea into a crisp one-page product specification including: Problem Statement, Target User, Non-Goals, Core User Flow (numbered steps), and Edge Cases:\n\n[Describe feature]",
  },
  {
    id: "img-brutalist-prism",
    title: "Obsidian & Cobalt Architectural Prism",
    category: "Image",
    targetTool: "image",
    length: "short",
    summary:
      "Minimalist geometric vector sculpture with dramatic studio rim lighting.",
    prompt:
      "Minimalist futuristic sculpture of [Primary Subject] crafted from matte obsidian monoliths and a glowing cobalt optical prism floating above a dark horizon grid, crisp directional studio lighting, clean architectural symmetry",
  },
  {
    id: "img-editorial-poster",
    title: "Swiss Bauhaus Exhibition Poster",
    category: "Image",
    targetTool: "image",
    length: "short",
    summary:
      "Bold geometric poster layout with overlapping circles, arcs, and sharp contrast.",
    prompt:
      "Swiss modernist exhibition artwork for [Exhibition Theme] with bold interlocking cobalt, warm amber, and slate geometric arcs on a deep matte charcoal canvas, balanced negative space, crisp vector edges",
  },
  {
    id: "img-orbital-horizon",
    title: "Orbital Sunrise Telemetry Horizon",
    category: "Image",
    targetTool: "image",
    length: "short",
    summary:
      "Atmospheric sci-fi landscape looking over a curved planetary limb.",
    prompt:
      "High-altitude orbital view looking down at a curved dark planet horizon illuminated by a thin [Atmosphere Color] atmospheric arc and subtle distant starfield, serene cinematic framing",
  },
  {
    id: "vid-product-launch",
    title: "Hardware Product Launch Teaser",
    category: "Video",
    targetTool: "video",
    length: "short",
    summary:
      "15-second 4-scene reveal pacing from silhouette macro shots to full reveal.",
    prompt:
      "A 15-second luxury hardware teaser revealing [Product Name] emerging from shadow with subtle cobalt rim light, macro lens sweeps, crisp sound design cues, and calm confident narration.",
  },
  {
    id: "vid-cyber-doc",
    title: "Future Architecture Mini-Documentary",
    category: "Video",
    targetTool: "video",
    length: "short",
    summary:
      "Slow-paced architectural documentary exploring glass coastal labs at twilight.",
    prompt:
      "A contemplative 20-second architectural film exploring [Building or Setting] at blue hour, slow dolly shots, warm interior tungsten glow contrasting cool dusk sky.",
  },
  {
    id: "vid-mobile-reel",
    title: "Vertical Creator Workflow Reel",
    category: "Video",
    targetTool: "video",
    length: "short",
    summary:
      "High-retention 9:16 social sequence built for mobile storytelling.",
    prompt:
      "Fast-paced vertical 9:16 studio reel showing [Creator Workflow Step 1], switching to live color grading, and exporting the final piece with crisp kinetic typography.",
  },
  {
    id: "photo-nordic-film",
    title: "Cool Nordic Blue-Hour Grade",
    category: "Photo",
    targetTool: "photo",
    length: "short",
    summary:
      "Clean contrast lift with muted shadows and crisp architectural highlights.",
    prompt:
      "Create a cool Nordic twilight color grade for [Subject Type] with crisp shadow separation, restrained saturation, slight cool temperature shift, and gentle edge vignette.",
  },
  {
    id: "photo-warm-editorial",
    title: "Warm 35mm Documentary Look",
    category: "Photo",
    targetTool: "photo",
    length: "short",
    summary:
      "Rich tungsten warmth and gentle contrast suitable for portraits and interiors.",
    prompt:
      "Suggest warm 35mm film color grading settings for [Scene Description] that preserve skin tones, lift midtone clarity, and add subtle nostalgic warmth without losing shadow detail.",
  },
  {
    id: "photo-monochrome-contrast",
    title: "High-Contrast Architectural Monochrome",
    category: "Photo",
    targetTool: "photo",
    length: "short",
    summary:
      "Dramatic black-and-white balance focused on geometry and light.",
    prompt:
      "Recommend a bold monochrome-inspired contrast and sharpness profile emphasizing architectural lines, sky depth, and specular highlights.",
  },
  {
    id: "write-launch-essay",
    title: "Founder Product Launch Announcement",
    category: "Writing",
    targetTool: "writing",
    length: "short",
    summary:
      "Clear, hype-free launch post explaining the problem, solution, and next steps.",
    prompt:
      "Write a concise, authoritative product launch announcement for [Product Name] explaining why existing [Industry] workflows feel fragmented and how an integrated workspace solves it without buzzwords.",
  },
  {
    id: "write-newsletter-brief",
    title: "Weekly AI Engineering Digest",
    category: "Writing",
    targetTool: "writing",
    length: "short",
    summary:
      "Scannable 3-minute newsletter covering practical workflows and takeaways.",
    prompt:
      "Draft an editorial newsletter issue for [Target Audience] summarizing three practical ways designers and solo developers use multimodal AI in daily production, with concrete examples and zero fluff.",
  },
  {
    id: "write-landing-copy",
    title: "Conversion-Focused Landing Page Copy",
    category: "Writing",
    targetTool: "writing",
    length: "short",
    summary:
      "Sharp headline, subheadline, and 3 outcome-led value pillars.",
    prompt:
      "Write conversion-focused landing page copy for [Offer or Product]: 1 punchy headline under 8 words, 1 concrete subheadline, and 3 outcome-focused capability blocks.",
  },
  {
    id: "voice-doc-narration",
    title: "Calm Documentary Opening Narration",
    category: "Voice",
    targetTool: "voice",
    length: "short",
    summary:
      "Measured, resonant studio narration crafted for crisp speech synthesis.",
    prompt:
      "Every great tool begins as a quiet observation. Before the first line of code is written for [Project Name], someone notices a pattern worth simplifying—and builds a calmer way forward.",
  },
  {
    id: "voice-podcast-intro",
    title: "Dual-Speaker Tech Podcast Opener",
    category: "Voice",
    targetTool: "voice",
    length: "short",
    summary:
      "Natural conversational intro designed for multi-speaker voice synthesis.",
    prompt:
      "Welcome back to [Podcast Name]. Today we're unpacking how independent builders are shipping full creative studios with lightweight web tools.",
  },
  {
    id: "voice-product-walkthrough",
    title: "Guided Studio Onboarding Clip",
    category: "Voice",
    targetTool: "voice",
    length: "short",
    summary:
      "Friendly, clear onboarding voiceover for new users.",
    prompt:
      "Welcome to AI Prompt Hub. Pick any studio from the workspace bar, drop in your starting prompt, and export your work cleanly whenever you're ready.",
  },
  {
    id: "browse-market-brief",
    title: "Live Competitive Landscape Brief",
    category: "Browsing",
    targetTool: "browsing",
    length: "short",
    summary:
      "Synthesize recent industry updates with verifiable web citations.",
    prompt:
      "What are the most notable open-weight and free-tier [Topic or Domain] tools released recently, and how do their capabilities compare for indie web builders?",
  },
  {
    id: "browse-docs-summary",
    title: "Technical Release Notes Extractor",
    category: "Browsing",
    targetTool: "browsing",
    length: "short",
    summary:
      "Distill breaking changes, new APIs, and migration steps from any docs URL.",
    prompt:
      "Summarize the key new features, breaking changes, and recommended upgrade steps for [Framework or Library] based on recent official release notes.",
  },
];

export const CURATED_PROMPTS: PromptItem[] = [
  ...BASE_CURATED_PROMPTS,
  ...SHORT_PROMPTS,
  ...LONG_PROMPTS,
];
