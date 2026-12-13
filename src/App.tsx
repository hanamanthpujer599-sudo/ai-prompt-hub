import React, { useEffect, useState } from "react";
import { Navbar } from "./components/Navbar";
import { AdsterraAds } from "./components/AdsterraAds";
import { HomeView } from "./components/HomeView";
import { StudioShell } from "./components/StudioShell";
import { Footer } from "./components/Footer";
import { ChatStudio } from "./studios/ChatStudio";
import { ImageStudio } from "./studios/ImageStudio";
import { VideoStudio } from "./studios/VideoStudio";
import { PhotoEditorStudio } from "./studios/PhotoEditorStudio";
import { WritingStudio } from "./studios/WritingStudio";
import { VoiceStudio } from "./studios/VoiceStudio";
import { BrowsingStudio } from "./studios/BrowsingStudio";
import { PromptLibraryStudio } from "./studios/PromptLibraryStudio";
import { StudiosDirectoryPage } from "./pages/StudiosDirectoryPage";
import { ContactPage } from "./pages/ContactPage";
import { PromptDetailPage } from "./pages/PromptDetailPage";
import { PROMPT_CATEGORY_PAGES } from "./data/prompts";
import { PageId, PromptCategorySlug, PromptItem } from "./types";

interface RouteState {
  page: PageId;
  categorySlug: PromptCategorySlug;
  promptDetailId?: string;
}

const VALID_SLUGS = new Set<string>(PROMPT_CATEGORY_PAGES.map((c) => c.slug));

function parseRouteFromLocation(): RouteState {
  // Support both clean pathname (/prompts/image) and legacy hash (#/chat)
  const hashClean = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  const rawPath = hashClean || window.location.pathname.replace(/^\/+|\/+$/g, "");
  const segments = rawPath.split("/").filter(Boolean);

  if (segments.length === 0) {
    return { page: "home", categorySlug: "all" };
  }

  const head = segments[0];

  if (head === "studios") return { page: "studios", categorySlug: "all" };
  if (head === "contact") return { page: "contact", categorySlug: "all" };
  if (
    head === "chat" ||
    head === "image" ||
    head === "video" ||
    head === "photo" ||
    head === "writing" ||
    head === "voice" ||
    head === "browsing"
  ) {
    return { page: head, categorySlug: "all" };
  }

  if (head === "library") {
    return { page: "library", categorySlug: "all" };
  }

  if (head === "prompts") {
    if (segments[1] === "detail" && segments[2]) {
      return {
        page: "prompt-detail",
        categorySlug: "all",
        promptDetailId: segments[2],
      };
    }
    const slug = segments[1] && VALID_SLUGS.has(segments[1])
      ? (segments[1] as PromptCategorySlug)
      : "all";
    return { page: "library", categorySlug: slug };
  }

  return { page: "home", categorySlug: "all" };
}

function buildPathForRoute(
  page: PageId,
  categorySlug: PromptCategorySlug = "all",
  promptDetailId?: string
): string {
  if (page === "home") return "/";
  if (page === "prompt-detail" && promptDetailId) {
    return `/prompts/detail/${promptDetailId}`;
  }
  if (page === "library") {
    return categorySlug && categorySlug !== "all"
      ? `/prompts/${categorySlug}`
      : "/prompts";
  }
  return `/${page}`;
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromLocation());
  const [pendingPrompt, setPendingPrompt] = useState<string>("");
  const [pendingVideoPhoto, setPendingVideoPhoto] = useState<string>("");
  const [autoRunVideo, setAutoRunVideo] = useState<boolean>(false);

  useEffect(() => {
    const sync = () => setRoute(parseRouteFromLocation());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const navigate = (
    page: PageId,
    categorySlug: PromptCategorySlug = "all",
    promptDetailId?: string
  ) => {
    const nextState: RouteState = { page, categorySlug, promptDetailId };
    setRoute(nextState);
    const targetUrl = buildPathForRoute(page, categorySlug, promptDetailId);
    window.history.pushState(nextState, "", targetUrl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLaunchPrompt = (item: PromptItem) => {
    setPendingPrompt(item.prompt);
    navigate(item.targetTool);
  };

  const consumePrompt = () => setPendingPrompt("");

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100">
      <Navbar activePage={route.page} onNavigate={navigate} />
      <AdsterraAds type="container" />

      <main className="flex-1">
        {route.page === "home" && (
          <HomeView
            onNavigate={navigate}
            onLaunchPrompt={handleLaunchPrompt}
          />
        )}

        {route.page === "studios" && (
          <StudiosDirectoryPage onNavigate={navigate} />
        )}

        {route.page === "contact" && (
          <ContactPage onNavigate={(p) => navigate(p)} />
        )}

        {route.page === "prompt-detail" && route.promptDetailId && (
          <PromptDetailPage
            promptId={route.promptDetailId}
            onNavigate={navigate}
            onLaunchPrompt={handleLaunchPrompt}
          />
        )}

        {(route.page === "chat" ||
          route.page === "image" ||
          route.page === "video" ||
          route.page === "photo" ||
          route.page === "writing" ||
          route.page === "voice" ||
          route.page === "browsing" ||
          route.page === "library") && (
          <StudioShell
            activeTool={route.page}
            onNavigate={(t) => navigate(t, t === "library" ? "all" : undefined)}
          >
            {route.page === "chat" && (
              <ChatStudio
                initialPrompt={pendingPrompt}
                onConsumePrompt={consumePrompt}
              />
            )}
            {route.page === "image" && (
              <ImageStudio
                initialPrompt={pendingPrompt}
                onConsumePrompt={consumePrompt}
              />
            )}
            {route.page === "video" && (
              <VideoStudio
                initialPrompt={pendingPrompt}
                onConsumePrompt={consumePrompt}
                initialImage={pendingVideoPhoto}
                autoGenerate={autoRunVideo}
                onConsumeImage={() => {
                  setPendingVideoPhoto("");
                  setAutoRunVideo(false);
                }}
              />
            )}
            {route.page === "photo" && (
              <PhotoEditorStudio
                initialPrompt={pendingPrompt}
                onConsumePrompt={consumePrompt}
                onCreateVideoFromPhoto={(photoDataUrl, videoPrompt) => {
                  setPendingVideoPhoto(photoDataUrl);
                  setPendingPrompt(videoPrompt);
                  setAutoRunVideo(true);
                  navigate("video");
                }}
              />
            )}
            {route.page === "writing" && (
              <WritingStudio
                initialPrompt={pendingPrompt}
                onConsumePrompt={consumePrompt}
              />
            )}
            {route.page === "voice" && (
              <VoiceStudio
                initialPrompt={pendingPrompt}
                onConsumePrompt={consumePrompt}
              />
            )}
            {route.page === "browsing" && (
              <BrowsingStudio
                initialPrompt={pendingPrompt}
                onConsumePrompt={consumePrompt}
              />
            )}
            {route.page === "library" && (
              <PromptLibraryStudio
                categorySlug={route.categorySlug}
                onChangeCategorySlug={(slug) => navigate("library", slug)}
                onOpenPromptDetail={(id) =>
                  navigate("prompt-detail", route.categorySlug, id)
                }
                onLaunchPrompt={handleLaunchPrompt}
              />
            )}
          </StudioShell>
        )}
      </main>
<AdsterraAds type="banner" />
      <Footer onNavigate={navigate} />
    </div>
  );
}
