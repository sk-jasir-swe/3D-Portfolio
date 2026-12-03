"use client";

import React, { useEffect, useRef, useState } from "react";

export function MagneticCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");
  const [interactiveHover, setInteractiveHover] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Only enable on desktop / fine pointer devices
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return;
    }
    setEnabled(true);

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const isControl = Boolean(target?.closest("a, button, input, textarea, select"));
      const tagged = target?.closest("[data-cursor]") as HTMLElement | null;

      if (isControl) {
        setLabel("");
        setInteractiveHover(true);
      } else if (tagged) {
        setLabel(tagged.getAttribute("data-cursor") || "");
        setInteractiveHover(false);
      } else {
        setLabel("");
        setInteractiveHover(false);
      }
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled) return null;

  const hasLabel = Boolean(label);

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[80] flex items-center justify-center rounded-full border transition-[width,height,opacity,background-color,border-color] duration-200 ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          hasLabel
            ? "h-12 w-12 border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]"
            : interactiveHover
              ? "h-10 w-10 border-2 border-[var(--accent)] bg-transparent"
              : pressed
                ? "h-14 w-14 border-[var(--accent)] bg-[var(--accent)]/15"
                : "h-8 w-8 border-[var(--line-strong)] bg-transparent"
        }`}
      >
        {hasLabel && (
          <span className="font-mono text-[9px] font-bold tracking-[0.14em] uppercase">
            {label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[81] h-1.5 w-1.5 rounded-full bg-[var(--accent)] transition-opacity duration-150 ${
          visible && !hasLabel ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}
