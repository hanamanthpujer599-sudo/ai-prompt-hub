import React from "react";
import { SAMPLE_PHOTO_IMAGE } from "../data/prompts";

interface StudioThumbnailProps {
  variant:
    | "chat"
    | "image"
    | "video"
    | "photo"
    | "writing"
    | "voice"
    | "browsing"
    | "library"
    | "short"
    | "long"
    | "saved"
    | "chat-code";
  label?: string;
  className?: string;
}

const PHOTO_MAP: Record<string, { src: string; alt: string }> = {
  image: {
    src: "/src/assets/images/studio_image_art_1797129662550.jpg",
    alt: "AI Image Studio sculptural prism visual",
  },
  video: {
    src: "/src/assets/images/studio_video_cinema_1797129663741.jpg",
    alt: "AI Video Studio cinema camera rig",
  },
  photo: {
    src: SAMPLE_PHOTO_IMAGE,
    alt: "AI Photo Editor glass conservatory at twilight",
  },
  voice: {
    src: "/src/assets/images/studio_voice_acoustics_1797129664302.jpg",
    alt: "AI Voice Studio acoustic condenser microphone",
  },
};

export const StudioThumbnail: React.FC<StudioThumbnailProps> = ({
  variant,
  label,
  className = "h-36 w-full",
}) => {
  const photo = PHOTO_MAP[variant];
  if (photo) {
    return (
      <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
        <img
          src={photo.src}
          alt={label || photo.alt}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111115]/85 via-[#111115]/25 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#0D0D11] ${className}`}
      aria-hidden="true"
    >
      {(variant === "chat" || variant === "chat-code") && (
        <svg viewBox="0 0 360 140" className="h-full w-full">
          <defs>
            <linearGradient id="thumbChat" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="360" height="140" fill="url(#thumbChat)" />
          <rect x="24" y="22" width="196" height="30" rx="7" fill="#18181B" stroke="#27272A" />
          <line x1="38" y1="37" x2="170" y2="37" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="116" y="64" width="220" height="52" rx="7" fill="#1E3A8A" fillOpacity="0.35" stroke="#3B82F6" strokeOpacity="0.45" />
          <line x1="134" y1="84" x2="296" y2="84" stroke="#93C5FD" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="134" y1="99" x2="242" y2="99" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {variant === "writing" && (
        <svg viewBox="0 0 360 140" className="h-full w-full">
          <defs>
            <linearGradient id="thumbWrite" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="360" height="140" fill="url(#thumbWrite)" />
          <line x1="32" y1="32" x2="180" y2="32" stroke="#E4E4E7" strokeWidth="4" strokeLinecap="round" />
          <line x1="32" y1="56" x2="316" y2="56" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="74" x2="290" y2="74" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="92" x2="306" y2="92" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
          <line x1="32" y1="110" x2="215" y2="110" stroke="#3B82F6" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {variant === "browsing" && (
        <svg viewBox="0 0 360 140" className="h-full w-full">
          <circle cx="180" cy="70" r="48" fill="none" stroke="#27272A" strokeWidth="1.5" />
          <ellipse cx="180" cy="70" rx="24" ry="48" fill="none" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="1.5" />
          <line x1="132" y1="70" x2="228" y2="70" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="1.5" />
          <line x1="140" y1="45" x2="220" y2="45" stroke="#27272A" strokeWidth="1.5" />
          <line x1="140" y1="95" x2="220" y2="95" stroke="#27272A" strokeWidth="1.5" />
        </svg>
      )}

      {(variant === "library" || variant === "saved") && (
        <svg viewBox="0 0 360 140" className="h-full w-full">
          <rect x="28" y="22" width="90" height="96" rx="7" fill="#18181B" stroke="#27272A" />
          <rect x="135" y="22" width="90" height="96" rx="7" fill="#18181B" stroke="#3B82F6" strokeOpacity="0.5" />
          <rect x="242" y="22" width="90" height="96" rx="7" fill="#18181B" stroke="#27272A" />
          <line x1="42" y1="46" x2="98" y2="46" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="149" y1="46" x2="205" y2="46" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="256" y1="46" x2="312" y2="46" stroke="#71717A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="42" y1="68" x2="88" y2="68" stroke="#3F3F46" strokeWidth="2" strokeLinecap="round" />
          <line x1="149" y1="68" x2="196" y2="68" stroke="#3B82F6" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
          <line x1="256" y1="68" x2="300" y2="68" stroke="#3F3F46" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {variant === "short" && (
        <svg viewBox="0 0 360 140" className="h-full w-full">
          <rect x="34" y="34" width="130" height="22" rx="6" fill="#1E3A8A" fillOpacity="0.45" stroke="#3B82F6" strokeOpacity="0.55" />
          <rect x="180" y="34" width="146" height="22" rx="6" fill="#18181B" stroke="#27272A" />
          <rect x="34" y="72" width="180" height="22" rx="6" fill="#18181B" stroke="#27272A" />
          <rect x="228" y="72" width="98" height="22" rx="6" fill="#1E3A8A" fillOpacity="0.35" stroke="#3B82F6" strokeOpacity="0.45" />
        </svg>
      )}

      {variant === "long" && (
        <svg viewBox="0 0 360 140" className="h-full w-full">
          <rect x="34" y="20" width="292" height="100" rx="8" fill="#141418" stroke="#27272A" />
          <line x1="54" y1="44" x2="210" y2="44" stroke="#60A5FA" strokeWidth="3" strokeLinecap="round" />
          <line x1="54" y1="64" x2="296" y2="64" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
          <line x1="54" y1="80" x2="280" y2="80" stroke="#52525B" strokeWidth="2" strokeLinecap="round" />
          <line x1="54" y1="96" x2="245" y2="96" stroke="#3F3F46" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
