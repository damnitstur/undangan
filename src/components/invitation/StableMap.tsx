"use client";

import React, { useEffect, useMemo, useRef } from "react";

type StableGoogleMapProps = {
  address: string;
  className?: string;
};

export const StableGoogleMap = React.memo(function StableGoogleMap({ address, className }: StableGoogleMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const iframeSrc = useMemo(() => {
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      address
    )}&t=&z=15&output=embed`;
  }, [address]);

  useEffect(() => {
    if (!iframeSrc || !mapContainerRef.current) return;

    mapContainerRef.current.innerHTML = "";

    const iframe = document.createElement("iframe");
    iframe.src = iframeSrc;
    iframe.width = "100%";
    iframe.height = "100%";
    iframe.style.border = "none";
    iframe.loading = "lazy";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "no-referrer-when-downgrade";

    mapContainerRef.current.appendChild(iframe);

    return () => {
      if (mapContainerRef.current) {
        mapContainerRef.current.innerHTML = "";
      }
    };
  }, [iframeSrc]);

  return (
    <div className={className}>
      <div ref={mapContainerRef} className="h-full w-full" />
      {/* Biar scroll halaman tidak ditangkap iframe */}
      <div className="absolute inset-0 z-10" />
    </div>
  );
});
