export type ToolId =
  | "home"
  | "chat"
  | "image"
  | "video"
  | "photo"
  | "writing"
  | "voice"
  | "browsing"
  | "library";

export type PageId =
  | ToolId
  | "studios"
  | "contact"
  | "prompt-detail";

export type PromptCategory =
  | "All"
  | "Chat & Code"
  | "Image"
  | "Video"
  | "Photo"
  | "Writing"
  | "Voice"
  | "Browsing";

export type PromptCategorySlug =
  | "all"
  | "short"
  | "long"
  | "saved"
  | "chat-code"
  | "image"
  | "video"
  | "photo"
  | "writing"
  | "voice"
  | "browsing";

export interface PromptCategoryMeta {
  slug: PromptCategorySlug;
  category: PromptCategory | "Saved" | "Short" | "Long";
  title: string;
  description: string;
  tip: string;
}

export type PromptLength = "all" | "short" | "long";

export interface PromptItem {
  id: string;
  title: string;
  category: Exclude<PromptCategory, "All">;
  targetTool: Exclude<ToolId, "home" | "library">;
  length: "short" | "long";
  summary: string;
  prompt: string;
  author?: string;
  isCustom?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface StudioMeta {
  id: Exclude<ToolId, "home">;
  index: string;
  name: string;
  shortLabel: string;
  category: string;
  description: string;
  capabilitySummary: string;
  image?: string;
}
