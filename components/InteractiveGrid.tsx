"use client";

import { useEffect, useRef } from "react";

type PointerPoint = { x: number; y: number };

const CELL = 22;
const GRID_RESPONSE_FADE = 680;

export default function InteractiveGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)");
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let frame = 0;
    let lastPointerTime = 0;
    let lastPointer: PointerPoint | null = null;
    let cursor: PointerPoint | null = null;
    let shiftX = 0;
    let shiftY = 0;
    let targetShiftX = 0;
    let targetShiftY = 0;
    let lastMotionTime = 0;
    let staticOnly = reducedMotion.matches || coarsePointer.matches;

    const warpPoint = (x: number, y: number, now: number) => {
      if (staticOnly || !cursor) return { x: x + shiftX, y: y + shiftY };
      const dx = x + shiftX - cursor.x;
      const dy = y + shiftY - cursor.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 128 || distance < 0.1) return { x: x + shiftX, y: y + shiftY };
      const intensity = Math.max(0, 1 - (now - lastMotionTime) / 650);
      // The shallow radial bend makes nearby grid points react to the cursor.
      const bend = Math.exp(-(distance * distance) / (2 * 56 * 56)) * 4.2 * intensity;
      return {
        x: x + shiftX + (dx / distance) * bend,
        y: y + shiftY + (dy / distance) * bend,
      };
    };

    const drawGridDots = (now: number) => {
      const columns = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);

      for (let row = -1; row <= rows + 1; row += 1) {
        for (let column = -1; column <= columns + 1; column += 1) {
          const x = column * CELL;
          const y = row * CELL;
          const point = warpPoint(x, y, now);

          context.beginPath();
          context.arc(point.x, point.y, 0.82, 0, Math.PI * 2);
          context.fillStyle = "#555";
          context.fill();
        }
      }
    };

    const draw = (now: number) => {
      context.clearRect(0, 0, width, height);

      drawGridDots(now);

    };

    const animate = (now: number) => {
      frame = 0;
      const active = !staticOnly && now - lastMotionTime < 720;
      if (active) {
        // Pointer velocity nudges the whole coordinate field; it settles as the dots return to rest.
        targetShiftX *= 0.84;
        targetShiftY *= 0.84;
        shiftX += (targetShiftX - shiftX) * 0.12;
        shiftY += (targetShiftY - shiftY) * 0.12;
      } else {
        shiftX += (0 - shiftX) * 0.12;
        shiftY += (0 - shiftY) * 0.12;
        if (Math.abs(shiftX) < 0.025) shiftX = 0;
        if (Math.abs(shiftY) < 0.025) shiftY = 0;
        if (now - lastMotionTime >= GRID_RESPONSE_FADE) {
          cursor = null;
        }
      }
      draw(now);
      if (active || shiftX !== 0 || shiftY !== 0) {
        frame = window.requestAnimationFrame(animate);
      }
    };

    const requestDraw = () => {
      if (!frame) frame = window.requestAnimationFrame(animate);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(12_000_000 / (width * height)));
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw(performance.now());
    };

    const onPointerMove = (event: PointerEvent) => {
      if (staticOnly || event.pointerType !== "mouse") return;
      const now = performance.now();
      const point = { x: event.clientX, y: event.clientY };
      if (lastPointer && now > lastPointerTime) {
        const elapsed = Math.max(8, now - lastPointerTime);
        targetShiftX = Math.max(-2.2, Math.min(2.2, -(point.x - lastPointer.x) / elapsed * 0.16));
        targetShiftY = Math.max(-2.2, Math.min(2.2, -(point.y - lastPointer.y) / elapsed * 0.16));
      }
      lastPointer = point;
      lastPointerTime = now;
      cursor = point;
      lastMotionTime = now;
      requestDraw();
    };

    const onPointerLeave = () => {
      lastPointer = null;
      cursor = null;
      targetShiftX = 0;
      targetShiftY = 0;
      lastMotionTime = performance.now() - 180;
      requestDraw();
    };

    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) onPointerLeave();
    };

    const updateMotionMode = () => {
      staticOnly = reducedMotion.matches || coarsePointer.matches;
      if (staticOnly) {
        cursor = null;
        lastPointer = null;
        targetShiftX = 0;
        targetShiftY = 0;
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        draw(performance.now());
      }
    };

    resize();
    canvas.classList.add("grid-active");
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerout", onPointerOut, { passive: true });
    reducedMotion.addEventListener("change", updateMotionMode);
    coarsePointer.addEventListener("change", updateMotionMode);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerout", onPointerOut);
      reducedMotion.removeEventListener("change", updateMotionMode);
      coarsePointer.removeEventListener("change", updateMotionMode);
    };
  }, []);

  return <canvas className="interactive-grid" ref={canvasRef} aria-hidden="true" />;
}
