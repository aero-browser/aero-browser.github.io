"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { heroBrowserMedia } from "../lib/media";

export default function MediaSlot() {
  const frameRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const comparisonRef = useRef<HTMLDivElement>(null);
  const isDraggingComparison = useRef(false);
  const [assetsMode, setAssetsMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null);
  const [comparisonPosition, setComparisonPosition] = useState(50);

  useEffect(() => {
    setAssetsMode(new URLSearchParams(window.location.search).get("assets") === "1");
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  const media = heroBrowserMedia;
  const hasSource =
    media.status === "ready" &&
    (media.type === "comparison" ? media.comparison !== null : Boolean(media.src));
  const comparisonStyle: CSSProperties & { "--comparison-position": string } = {
    "--comparison-position": `${comparisonPosition}%`,
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion === false) {
      void video.play().catch((error: unknown) => {
        if (error instanceof DOMException && (error.name === "AbortError" || error.name === "NotAllowedError")) return;
        console.error(`Unable to play "${media.id}".`, error);
      });
    } else {
      video.pause();
    }
  }, [media.id, reducedMotion]);

  const updateComparisonPosition = (clientX: number) => {
    const slider = comparisonRef.current;
    if (!slider) return;
    const bounds = slider.getBoundingClientRect();
    if (bounds.width === 0) return;
    const position = ((clientX - bounds.left) / bounds.width) * 100;
    setComparisonPosition(Math.max(0, Math.min(100, position)));
  };

  const handleComparisonPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    isDraggingComparison.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateComparisonPosition(event.clientX);
  };

  const handleComparisonPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isDraggingComparison.current) updateComparisonPosition(event.clientX);
  };

  const handleComparisonKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 10 : 2;
    let position: number | null = null;
    switch (event.key) {
      case "ArrowLeft":
      case "ArrowDown":
        position = comparisonPosition - step;
        break;
      case "ArrowRight":
      case "ArrowUp":
        position = comparisonPosition + step;
        break;
      case "PageDown":
        position = comparisonPosition - 10;
        break;
      case "PageUp":
        position = comparisonPosition + 10;
        break;
      case "Home":
        position = 0;
        break;
      case "End":
        position = 100;
        break;
    }

    if (position !== null) {
      event.preventDefault();
      setComparisonPosition(Math.max(0, Math.min(100, position)));
    }
  };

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
      frame.style.setProperty("--media-tilt-x", `${-y * 2.2}deg`);
      frame.style.setProperty("--media-tilt-y", `${x * 2.2}deg`);
      frame.style.setProperty("--media-shift-x", `${x * 4}px`);
      frame.style.setProperty("--media-shift-y", `${y * 4}px`);
      frame.style.setProperty("--media-scale", "1.012");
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
          src={media.src ?? undefined}
          poster={media.poster ?? undefined}
          muted
          loop
          playsInline
          preload={reducedMotion === false ? "metadata" : "none"}
          aria-label={media.capture}
        />
      )}
      {hasSource && media.type === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="hero-media-content hero-media-image" src={media.src ?? undefined} alt={media.capture} fetchPriority="high" />
      )}
      {hasSource && media.type === "comparison" && media.comparison && (
        <div
          ref={comparisonRef}
          className="comparison-slider"
          role="slider"
          tabIndex={0}
          aria-label="Before and after Aero browser comparison"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(comparisonPosition)}
          aria-valuetext={`${Math.round(100 - comparisonPosition)}% before, ${Math.round(comparisonPosition)}% after`}
          style={comparisonStyle}
          onPointerDown={handleComparisonPointerDown}
          onPointerMove={handleComparisonPointerMove}
          onPointerUp={() => { isDraggingComparison.current = false; }}
          onPointerCancel={() => { isDraggingComparison.current = false; }}
          onLostPointerCapture={() => { isDraggingComparison.current = false; }}
          onKeyDown={handleComparisonKeyDown}
        >
          {/* eslint-disable @next/next/no-img-element */}
          <img
            className="comparison-image comparison-image-before"
            src={media.comparison.before.src}
            alt={media.comparison.before.alt}
            fetchPriority="high"
            draggable={false}
          />
          <div className="comparison-after">
            <img
              className="comparison-image"
              src={media.comparison.after.src}
              alt={media.comparison.after.alt}
              fetchPriority="high"
              draggable={false}
            />
            {comparisonPosition < 91 && <span className="comparison-label">AFTER</span>}
          </div>
          {comparisonPosition > 9 && <span className="comparison-label comparison-label-before">BEFORE</span>}
          {/* eslint-enable @next/next/no-img-element */}
          <span className="comparison-divider" aria-hidden="true">
            <span className="comparison-handle" />
          </span>
        </div>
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
