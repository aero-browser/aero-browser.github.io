"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import { heroBrowserMedia } from "../lib/media";

export default function MediaSlot() {
  const frameRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [assetsMode, setAssetsMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    setAssetsMode(new URLSearchParams(window.location.search).get("assets") === "1");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  const media = heroBrowserMedia;
  const hasSource = media.status === "ready" && Boolean(media.src);

  useEffect(() => {
    if (media.type !== "video") return;
    const frame = frameRef.current;
    if (!frame) return;

    if (!("IntersectionObserver" in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting);
    }, { threshold: 0.1 });
    observer.observe(frame);
    return () => observer.disconnect();
  }, [media.type]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion === false && isInView) {
      void video.play().catch((error: unknown) => {
        if (error instanceof DOMException && (error.name === "AbortError" || error.name === "NotAllowedError")) return;
        console.error(`Unable to play "${media.id}".`, error);
      });
    } else {
      video.pause();
    }
  }, [media.id, reducedMotion, isInView]);

  useEffect(() => {
    const frame = frameRef.current;
    const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)");
    if (!frame || reducedMotion !== false || coarsePointer.matches) return;

    const resetTilt = () => {
      frame.style.setProperty("--media-tilt-x", "0deg");
      frame.style.setProperty("--media-tilt-y", "0deg");
      frame.style.setProperty("--media-shift-x", "0px");
      frame.style.setProperty("--media-shift-y", "0px");
      frame.style.setProperty("--media-scale", "1");
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || coarsePointer.matches) return;
      // Viewport-relative input makes the browser respond as part of the full scene, not only on hover.
      const x = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2));
      const y = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2));
      frame.style.setProperty("--media-tilt-x", `${-y * 4.2}deg`);
      frame.style.setProperty("--media-tilt-y", `${x * 4.2}deg`);
      frame.style.setProperty("--media-shift-x", `${x * 5}px`);
      frame.style.setProperty("--media-shift-y", `${y * 5}px`);
      frame.style.setProperty("--media-scale", "1.018");
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) resetTilt();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    coarsePointer.addEventListener("change", resetTilt);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      coarsePointer.removeEventListener("change", resetTilt);
      resetTilt();
    };
  }, [reducedMotion]);

  return (
    <figure
      ref={frameRef}
      className="hero-media-frame"
      data-media-id={media.id}
    >
      {hasSource && media.type === "video" && (
        <video
          ref={videoRef}
          className="hero-media-content"
          src={isInView && reducedMotion === false ? media.src ?? undefined : undefined}
          poster={media.poster ?? undefined}
          autoPlay
          muted
          loop
          playsInline
          preload={isInView && reducedMotion === false ? "metadata" : "none"}
          aria-label={media.capture}
        />
      )}
      {hasSource && media.type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="hero-media-content hero-media-image" src={media.src ?? undefined} alt={media.capture} fetchPriority="high" />
      )}
      {!hasSource && (
        <div className="media-pending">
          <span className="media-coordinate" aria-hidden="true">＋</span>
          <span className="media-pending-id">{media.id}</span>
          <span className="media-pending-state">capture pending</span>
        </div>
      )}
      {assetsMode && (
        <figcaption className="media-inspector">
          <span>Asset ID</span><strong>{media.id}</strong>
          <span>Capture description</span><strong>{media.capture}</strong>
          <span>Recommended dimensions</span><strong>{media.dimensions}</strong>
        </figcaption>
      )}
    </figure>
  );
}
