import { useLayoutEffect, useRef } from "react";

export function useSectionRefresh() {
  const initialTarget = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section[id]"));
    const terminal = document.getElementById("terminal");
    const header = document.querySelector("header");
    const key = `portfolio:refresh-section:${location.pathname}${location.search}`;

    function rememberSection() {
      const readingLine = (header?.getBoundingClientRect().bottom ?? 0) + 1;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > readingLine) break;
        current = section;
      }
      if (terminal && current?.contains(terminal)) {
        const bounds = terminal.getBoundingClientRect();
        if (bounds.top <= readingLine && bounds.bottom > readingLine) current = terminal;
      }
      if (current) {
        try {
          sessionStorage.setItem(key, current.id);
        } catch {
          // Keep the browser's normal scroll restoration if tab storage is unavailable.
        }
      }
    }

    let savedId: string | null = null;
    try {
      savedId = sessionStorage.getItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // Explicit section links also work without storage.
    }
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const reload = navigation?.type === "reload" && new URL(navigation.name).pathname === location.pathname;
    const saved = reload && savedId
      ? [...sections, terminal].find(section => section?.id === savedId)
      : null;
    const hashTarget = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    initialTarget.current ??= saved ?? hashTarget;
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);

    window.addEventListener("pagehide", rememberSection);
    const target = initialTarget.current;
    if (!target) return () => window.removeEventListener("pagehide", rememberSection);

    // Keep the heading aligned while lazy sections and web fonts settle.
    // Release immediately when the visitor starts navigating or scrolling.
    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    const previousRestoration = history.scrollRestoration;
    const root = document.documentElement;
    const previousBehavior = root.style.scrollBehavior;
    history.scrollRestoration = "manual";
    root.style.scrollBehavior = "auto";
    const align = () => target.scrollIntoView({ behavior: "instant", block: "start" });
    let frame = 0;
    const scheduleAlignment = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        align();
        if (document.readyState === "complete" && document.fonts.status === "loaded") {
          frame = requestAnimationFrame(release);
        }
      });
    };
    const observer = new ResizeObserver(scheduleAlignment);
    function release() {
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      history.scrollRestoration = previousRestoration;
      root.style.scrollBehavior = previousBehavior;
    }
    for (const section of sections) observer.observe(section);
    if (target === terminal && terminal.previousElementSibling) observer.observe(terminal.previousElementSibling);
    for (const event of ["pointerdown", "touchstart", "wheel", "keydown", "hashchange", "pagehide"]) {
      window.addEventListener(event, release, options);
    }
    window.addEventListener("pageshow", scheduleAlignment, options);
    document.fonts.addEventListener("loadingdone", scheduleAlignment, options);
    align();
    scheduleAlignment();

    return () => {
      window.removeEventListener("pagehide", rememberSection);
      if (!events.signal.aborted) release();
    };
  }, []);
}
