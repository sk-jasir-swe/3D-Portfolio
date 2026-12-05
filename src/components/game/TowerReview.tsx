"use client";

import { useEffect, useRef, useState } from "react";
import type { Slab } from "@/lib/slab-game";
import { STEP, drawSlabs, playCamera, reviewCamera, sizeSlabCanvas } from "./draw-slabs";
import styles from "./slabs.module.css";

export function TowerReview({ tower }: { tower: Slab[] }) {
  const floor = tower.length - 1;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const focus = useRef<number | null>(null);
  const camera = useRef({ scale: 1, baseY: 0 });
  const drag = useRef<{ id: number; y: number; floor: number; pixelsPerFloor: number } | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);

  function inspect(value: number | null) {
    focus.current = value === null ? null : Math.max(0, Math.min(floor, value));
    setSelectedFloor(focus.current === null ? null : Math.round(focus.current));
    redraw.current?.();
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let size = sizeSlabCanvas(canvas, ctx);
    let frameId = 0;
    const start = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let revealing = !reduce;

    function paint(now: number) {
      const { width, height } = size;
      if (!ctx || !width || !height) return;
      const end = reviewCamera(width, height, floor, focus.current);
      if (revealing) {
        const t = Math.min(1, Math.max(0, (now - start) / 600));
        const from = playCamera(width, height, floor);
        const remaining = (1 - t) ** 3;
        end.scale += (from.scale - end.scale) * remaining;
        end.baseY += (from.baseY - end.baseY) * remaining;
        revealing = t < 1;
      }
      camera.current = end;
      drawSlabs(ctx, width, height, tower, null, null, now, end);
    }
    function animate(now: number) {
      paint(now);
      if (revealing) frameId = requestAnimationFrame(animate);
    }
    redraw.current = () => {
      revealing = false;
      cancelAnimationFrame(frameId);
      paint(performance.now());
    };
    animate(start);
    const observer = new ResizeObserver(() => {
      size = sizeSlabCanvas(canvas, ctx);
      drag.current = null;
      paint(performance.now());
    });
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      redraw.current = null;
    };
  }, [floor, tower]);

  return <>
    <canvas ref={canvasRef} aria-hidden="true" />
    {floor > 0 && <div
      className={styles.inspector}
      role="slider" tabIndex={0} aria-label="Inspect finished tower" aria-orientation="vertical"
      aria-valuemin={0} aria-valuemax={floor} aria-valuenow={selectedFloor ?? floor}
      aria-valuetext={selectedFloor === null ? `Full tower, ${floor} floors` : `Floor ${selectedFloor} of ${floor}`}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const position = (camera.current.baseY - (event.clientY - bounds.top)) / (camera.current.scale * STEP);
        const close = reviewCamera(bounds.width, bounds.height, floor, 0);
        drag.current = {
          id: event.pointerId, y: event.clientY,
          floor: focus.current ?? Math.max(0, Math.min(floor, position)),
          pixelsPerFloor: close.scale * STEP,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        const start = drag.current;
        if (!start || event.pointerId !== start.id) return;
        const delta = event.clientY - start.y;
        if (focus.current === null && Math.abs(delta) < 4) return;
        inspect(start.floor + delta / start.pixelsPerFloor);
        start.floor = focus.current ?? start.floor;
        start.y = event.clientY;
      }}
      onLostPointerCapture={event => {
        if (drag.current?.id === event.pointerId) drag.current = null;
      }}
      onKeyDown={event => {
        const current = selectedFloor ?? floor;
        switch (event.key) {
          case "ArrowUp": inspect(current + 1); break;
          case "ArrowDown": inspect(current - 1); break;
          case "Home": inspect(0); break;
          case "End": inspect(floor); break;
          case "Escape": inspect(null); break;
          default: return;
        }
        event.preventDefault();
      }}
    />}
    {selectedFloor !== null && <>
      <span className={styles.floorLabel}>Floor {selectedFloor} / {floor}</span>
      <button className={styles.fullTower} type="button" onClick={() => inspect(null)}>Full tower</button>
    </>}
  </>;
}
