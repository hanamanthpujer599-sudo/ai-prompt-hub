
import React, { useEffect } from "react";

declare global {
  interface Window {
    atOptions?: {
      key: string;
      format: string;
      height: number;
      width: number;
      params: Record<string, unknown>;
    };
  }
}

export function AdsterraAds() {
  useEffect(() => {
    const firstUrl =
      "https://bauval.org/21/9cd52db52a2c0a84a0b2f0a48000efce";

    const secondUrl =
      "https://bauval.org/22/158c3246fa254c4c4b6ddbc7100251b4";

    if (!document.querySelector(`script[src="${firstUrl}"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.setAttribute("data-cfasync", "false");
      script.src = firstUrl;
      document.body.appendChild(script);
    }

    window.atOptions = {
      key: "158c3246fa254c4c4b6ddbc7100251b4",
      format: "iframe",
      height: 50,
      width: 320,
      params: {},
    };

    if (!document.querySelector(`script[src="${secondUrl}"]`)) {
      const script = document.createElement("script");
      script.setAttribute("data-cfasync", "false");
      script.src = secondUrl;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <div className="w-full flex flex-col items-center gap-6 py-6">
      <div id="container-9cd52db52a2c0a84a0b2f0a48000efce" />
      <div className="w-full flex justify-center overflow-hidden">
        <div id="adsterra-banner-slot" />
      </div>
    </div>
  );
}
