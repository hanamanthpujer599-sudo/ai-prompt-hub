
import React, { useEffect, useRef } from "react";

interface AdsterraAdsProps {
  type: "container" | "banner";
}

export function AdsterraAds({ type }: AdsterraAdsProps) {
  const adRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = adRef.current;
    if (!container) return;

    container.innerHTML = "";

    if (type === "container") {
      const adContainer = document.createElement("div");
      adContainer.id = "container-9cd52db52a2c0a84a0b2f0a48000efce";
      container.appendChild(adContainer);

      const script = document.createElement("script");
      script.async = true;
      script.dataset.cfasync = "false";
      script.src =
        "https://bauval.org/21/9cd52db52a2c0a84a0b2f0a48000efce";
      container.appendChild(script);
    }

    if (type === "banner") {
      const options = document.createElement("script");
      options.innerHTML = `
        atOptions = {
          'key': '158c3246fa254c4c4b6ddbc7100251b4',
          'format': 'iframe',
          'height': 50,
          'width': 320,
          'params': {}
        };
      `;
      container.appendChild(options);

      const script = document.createElement("script");
      script.dataset.cfasync = "false";
      script.src =
        "https://bauval.org/22/158c3246fa254c4c4b6ddbc7100251b4";
      container.appendChild(script);
    }

    return () => {
      container.innerHTML = "";
    };
  }, [type]);

  return (
    <div
      ref={adRef}
      className="flex justify-center items-center w-full min-h-[60px] my-4 overflow-hidden"
    />
  );
}
