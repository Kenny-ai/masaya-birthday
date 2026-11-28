"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useProgress } from "@react-three/drei";
import { siteContent } from "@/content/site";

export function AssetLoadingScreen() {
  const { active, progress, loaded, total } = useProgress();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!active) { setShow(false); return; }
    const timer = setTimeout(() => setShow(true), 180);
    return () => clearTimeout(timer);
  }, [active]);
  if (!show) return null;
  const value = Math.max(0, Math.min(100, Math.round(progress)));
  return createPortal(<div className="asset-loading-screen" role="status" aria-live="polite">
    <div className="asset-loading-card"><span className="loading-heart" aria-hidden="true">♡</span>
      <p>{siteContent.gallery.loading}</p>
      <div className="asset-progress" role="progressbar" aria-label={siteContent.gallery.loading} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}><span style={{ width: `${value}%` }} /></div>
      <small>{value}% · {loaded}/{total}</small>
    </div>
  </div>, document.body);
}
