"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { siteContent as content, type MemoryMedia } from "@/content/site";
import { memoryDate } from "@/lib/media";

export function MemoryGalleryList({ items, onOpen, playing, onPlay }: { items: MemoryMedia[]; onOpen: (id: string) => void; playing: string | null; onPlay: (id: string) => void }) {
  return <div className="gallery-list">
    <h3>{content.gallery.title}</h3>
    <p className="sub">{items.length ? content.gallery.hint : content.gallery.empty}</p>
    {items.map((item) => <article className="gallery-list-item" key={item.id}>
      <button className="memory-open" aria-label={`${content.gallery.open}: ${item.caption}`} onClick={() => onOpen(item.id)}>
        {item.type === "photo" || item.poster ? <Image src={item.type === "photo" ? item.src : item.poster!} alt="" width={64} height={72} sizes="64px" loading="lazy" quality={60} onError={(event) => { event.currentTarget.style.visibility = "hidden"; }} /> : <span className="memory-video-icon" aria-hidden="true">▶</span>}
        <span><b>{item.caption}</b><time dateTime={item.date}>{memoryDate(item.date)}</time></span>
      </button>
      {item.type === "video" && <button className="memory-play" aria-label={`${playing === item.id ? content.gallery.pause : content.gallery.play}: ${item.caption}`} onClick={() => onPlay(item.id)}>{playing === item.id ? "Ⅱ" : "▶"}</button>}
    </article>)}
  </div>;
}

function EnlargedMedia({ item }: { item: MemoryMedia }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (failed) return <p className="media-error" role="status">{content.gallery.unavailable}</p>;
  return <div className="enlarged-frame" aria-busy={!loaded}>
    {!loaded && <div className="enlarged-loading" role="status">{item.type === "video" ? content.gallery.loadingVideo : content.gallery.loading}</div>}
    {item.type === "photo"
      ? <Image className="enlarged-photo" src={item.src} alt={item.alt || item.caption} width={1600} height={1200} sizes="(max-width: 600px) calc(100vw - 48px), (max-width: 1000px) 90vw, 950px" quality={75} style={{ opacity: loaded ? 1 : 0 }} onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
      : <video className="enlarged-video" src={item.src} poster={item.poster} muted loop playsInline controls preload="metadata" onLoadedMetadata={() => setLoaded(true)} onError={() => setFailed(true)} />}
  </div>;
}

export function MemoryLightbox({ items, selected, onSelect, onClose }: { items: MemoryMedia[]; selected: string | null; onSelect: (id: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const active = items.findIndex((item) => item.id === selected);
  const item = items[active];
  useEffect(() => {
    if (!item || !dialog.current) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    dialog.current.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.current?.close();
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [!!item]);
  if (!item) return null;
  return createPortal(<dialog className="memory-lightbox" ref={dialog} aria-labelledby="memory-caption" onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }} onKeyDown={(event) => {
    if ((event.target as HTMLElement).tagName === "VIDEO") return;
    if (event.key === "ArrowLeft" && items.length > 1) onSelect(items[(active - 1 + items.length) % items.length].id);
    if (event.key === "ArrowRight" && items.length > 1) onSelect(items[(active + 1) % items.length].id);
  }}>
    <div className="memory-lightbox-inner">
      <button className="memory-close" onClick={onClose} autoFocus>{content.gallery.close} ✕</button>
      <EnlargedMedia key={item.id} item={item} />
      <div className="memory-caption"><h2 id="memory-caption">{item.caption}</h2><time dateTime={item.date}>{memoryDate(item.date)}</time>{item.type === "video" && <p>{content.gallery.muted}</p>}</div>
      {items.length > 1 && <div className="memory-navigation"><button onClick={() => onSelect(items[(active - 1 + items.length) % items.length].id)}>{content.gallery.previous}</button><button onClick={() => onSelect(items[(active + 1) % items.length].id)}>{content.gallery.next}</button></div>}
    </div>
  </dialog>, document.body);
}
