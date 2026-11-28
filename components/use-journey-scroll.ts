"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { progressAtOffset, type JourneyState } from "@/lib/journey";

export function useJourneyScroll(root: RefObject<HTMLDivElement | null>, state: RefObject<JourneyState>, enabled: boolean, reducedMotion: boolean) {
  useEffect(() => {
    if (!enabled || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const element = root.current;
    let anchors: number[] = [];
    const proxy = { offset: 0 };
    const context = gsap.context(() => {
      const stops = Array.from(element.querySelectorAll<HTMLElement>(".journey-stop"));
      const measure = () => {
        const origin = element.getBoundingClientRect().top;
        anchors = stops.map((stop) => stop.getBoundingClientRect().top - origin);
      };
      measure();
      gsap.fromTo(proxy, { offset: 0 }, {
        offset: () => anchors[anchors.length - 1] || 1,
        ease: "none",
        onUpdate: () => { state.current.progress = progressAtOffset(proxy.offset, anchors, window.innerHeight * 0.85); },
        scrollTrigger: {
          trigger: element,
          start: "top top",
          end: () => `+=${anchors[anchors.length - 1] || 1}`,
          scrub: reducedMotion ? true : 0.65,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
        },
      });
      if (!reducedMotion) stops.forEach((stop, index) => {
        const panel = stop.querySelector(".journey-panel");
        const timeline = gsap.timeline({ scrollTrigger: { trigger: stop, start: "top 95%", end: "bottom 5%", scrub: 0.35 } });
        timeline.fromTo(panel, { opacity: 0.12, y: 36 }, { opacity: 1, y: 0, duration: 0.18, ease: "power1.out" })
          .to(panel, { opacity: 1, y: 0, duration: 0.64 });
        if (index < stops.length - 1) timeline.to(panel, { opacity: 0.12, y: -25, duration: 0.18 });
      });
    }, element);
    const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
    resizeObserver.observe(element);
    // Fonts can change wrapping and therefore each stop's scroll distance.
    let cancelled = false;
    document.fonts.ready.then(() => { if (!cancelled) ScrollTrigger.refresh(); });
    ScrollTrigger.refresh();
    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      context.revert();
      state.current.progress = 0;
    };
  }, [root, state, enabled, reducedMotion]);
}
