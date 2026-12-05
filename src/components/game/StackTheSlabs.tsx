"use client";

import Link from "next/link";
import { ArrowLeft, Layers3, Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BASE, FLIGHT_LIMIT, SAVE_KEY, flightOffset, landSlab, movingSlab, readSlabSave, type Slab } from "@/lib/slab-game";
import { DISPLAY_TOWER, drawSlabs, sizeSlabCanvas, type LandingEffect } from "./draw-slabs";
import { TowerReview } from "./TowerReview";
import styles from "./slabs.module.css";

type Mode = "loading" | "ready" | "playing" | "paused" | "over";

export function StackTheSlabs() {
  const [mode, setMode] = useState<Mode>("loading");
  const [tower, setTower] = useState<Slab[]>([BASE]);
  const [best, setBest] = useState(0);
  const [message, setMessage] = useState("");
  const [storageAvailable, setStorageAvailable] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const shownOffset = useRef<number | null>(null);
  const landing = useRef<LandingEffect | null>(null);
  const floor = tower.length - 1;
  const targetSize = tower.length % 2 ? tower[floor].width : tower[floor].depth;

  useEffect(() => {
    function restore() {
      const save = readSlabSave();
      setTower(save.tower ?? [BASE]);
      setBest(save.best);
      setMode(save.tower ? "paused" : "ready");
      elapsed.current = 0;
      shownOffset.current = null;
      landing.current = null;
      setMessage("");
    }
    restore();
    const onStorage = (event: StorageEvent) => {
      if (event.key === SAVE_KEY || event.key === null) restore();
    };
    const pause = () => setMode(current => current === "playing" ? "paused" : current);
    const onVisibility = () => { if (document.hidden) pause(); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pagehide", pause);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pagehide", pause);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  function save(next: Slab[] | null) {
    const high = Math.max(best, readSlabSave().best, next ? next.length - 1 : floor);
    setBest(high);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ best: high, tower: next }));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }

  function start() {
    const base = [BASE];
    elapsed.current = 0;
    shownOffset.current = null;
    landing.current = null;
    setTower(base);
    setMessage("");
    save(base);
    setMode("playing");
  }

  function drop() {
    const offset = shownOffset.current;
    if (mode !== "playing" || offset === null) return;
    shownOffset.current = null;
    const result = landSlab(tower[floor], floor + 1, offset);
    if (!result) {
      landing.current = null;
      setMode("over");
      save(null);
      return;
    }
    const next = [...tower, result.slab];
    landing.current = { floor: floor + 1, cut: result.offcut, perfect: result.perfect, at: performance.now() };
    elapsed.current = 0;
    save(next);
    setTower(next);
    setMessage(result.perfect ? "Perfect landing" : "Landed");
  }

  // Keep simulation coordinates independent of canvas pixels and orientation.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let width = 0, height = 0, frameId = 0;
    let lastTime = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const preview = mode === "loading" || mode === "ready";
    const scene = preview ? DISPLAY_TOWER : tower;
    const top = scene[scene.length - 1];

    function render(now: number) {
      if (!ctx || !width || !height) return;
      let active: Slab | null = null;
      if (preview) {
        active = movingSlab(top, scene.length, 0.36);
      } else if (mode === "playing" || mode === "paused") {
        const offset = flightOffset(scene.length, elapsed.current);
        if (mode === "playing") shownOffset.current = offset;
        active = movingSlab(top, scene.length, offset);
        // Follow the direction the player sees on screen on both travel axes.
        const screenOffset = scene.length % 2 ? offset : -offset;
        if (marker.current) marker.current.style.transform = `translateX(${50 * screenOffset / FLIGHT_LIMIT}%)`;
      }
      drawSlabs(ctx, width, height, scene, active, reduce.matches ? null : landing.current, now);
    }

    function resize() {
      if (!canvas || !ctx) return;
      ({ width, height } = sizeSlabCanvas(canvas, ctx));
      render(performance.now());
    }

    function tick(now: number) {
      elapsed.current += Math.min(Math.max(now - lastTime, 0), 60) / 1000;
      lastTime = now;
      render(now);
      frameId = requestAnimationFrame(tick);
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (mode === "playing") frameId = requestAnimationFrame(tick);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [mode, tower]);

  const pause = () => setMode("paused");
  useEffect(() => {
    if (mode !== "playing") return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        pause();
      } else if (event.code === "Space" && !(event.target instanceof Element && event.target.closest("a, [data-secondary]"))) {
        event.preventDefault();
        if (!event.repeat) drop();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const status = mode === "over" ? `Round over · ${floor} ${floor === 1 ? "floor" : "floors"}`
    : mode === "paused" ? "Paused · Floor " + floor
    : mode === "playing" ? (message ? message + " · Floor " + floor : "Aim for the base")
    : "Ready to play";
  const primaryText = mode === "playing" ? "Drop slab" : mode === "paused" ? <>Resume<span className={styles.resumeFloor}> from floor {floor}</span></>
    : mode === "over" ? "Play again" : "Start game";
  const ActionIcon = mode === "playing" ? Layers3 : mode === "over" ? RotateCcw : Play;

  return (
    <main className={styles.page}>
      <div className={styles.wrap}>
        <nav className={styles.nav} aria-label="Game navigation">
          <Link href="/#playground" prefetch={false}><ArrowLeft size={16} /> Back to playground</Link>
        </nav>
        <div className={styles.layout}>
          <header className={styles.intro}>
            <h1>Stack the <span>Slabs</span></h1>
            <p>{mode === "over" ? "Your finished tower, from base to top." : "Aim for the dashed outline. Only the part that overlaps stays on the tower."}</p>
          </header>
          <dl className={styles.scores}>
            <div><dt>Floors</dt><dd>{floor}</dd></div>
            <div><dt><Trophy size={13} aria-hidden="true" /> Best</dt><dd>{best}</dd></div>
          </dl>
          <div className={styles.stage}>
            <div className={styles.status} role="status"><i />{status}</div>
            {mode === "over" ? <TowerReview tower={tower} /> : <canvas ref={canvasRef} aria-hidden="true" />}
            {(mode === "playing" || mode === "paused") && <div className={styles.aimGuide} aria-hidden="true">
              <span>Drop at center</span>
              <div className={styles.track}>
                <span className={styles.zone} style={{ width: `${100 * targetSize / FLIGHT_LIMIT}%` }} />
                <span className={styles.marker} ref={marker} />
              </div>
            </div>}
            {mode === "playing" && <button type="button" className={styles.hitArea} aria-label="Drop slab on tower" onClick={drop} />}
          </div>
          <div className={styles.controls}>
            <div className={styles.buttons}>
              <button type="button" className={styles.primary} disabled={mode === "loading"} onClick={() => {
                if (mode === "playing") drop();
                else if (mode === "paused") setMode("playing");
                else start();
              }}><ActionIcon size={16} aria-hidden="true" /><span>{primaryText}</span></button>
              {mode === "playing" && <button type="button" data-secondary className={styles.secondary} onClick={pause}><Pause size={15} /> Pause</button>}
              {mode === "paused" && <button type="button" data-secondary className={styles.secondary} onClick={start}><RotateCcw size={15} /> New game</button>}
            </div>
            <p className={styles.hint}>{mode === "over"
              ? floor > 0 ? "Drag up or down to inspect. Use ↑ and ↓ on the tower with a keyboard." : "Play again to build your first floor."
              : "Tap or press Space when the marker reaches the center."}</p>
            {!storageAvailable && <p className={styles.hint}>Browser storage unavailable. Progress lasts for this visit.</p>}
          </div>
        </div>
      </div>
    </main>
  );
}
