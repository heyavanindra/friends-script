"use client";

import { ArrowUp, Bookmark, BookOpen, Minus, Plus, Type } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { getBookmark, getContinuePosition, removeBookmark, saveBookmark, saveContinuePosition, useBookmarks, type ReadingPosition } from "@/lib/reading-state";

const defaultSize = 100;
const minSize = 90;
const maxSize = 150;
const storageKey = "friends-script-text-size";
const dockEase = [0.23, 1, 0.32, 1] as const;

function readingLine() {
  return (document.querySelector("[data-sticky-nav]")?.getBoundingClientRect().bottom ?? 64) + 18;
}

function positionAt(sheet: HTMLDivElement, episodeId: string): ReadingPosition | null {
  const lines = sheet.querySelectorAll<HTMLElement>("[data-script-line]");
  if (!lines.length) return null;
  const target = readingLine();
  let start = 0;
  let end = lines.length - 1;
  while (start < end) {
    const middle = Math.floor((start + end) / 2);
    if (lines[middle].getBoundingClientRect().bottom < target) start = middle + 1;
    else end = middle;
  }
  const rect = lines[start].getBoundingClientRect();
  const offset = Math.max(0, Math.min(1, (target - rect.top) / Math.max(1, rect.height)));
  return { episodeId, line: start, offset, updatedAt: Date.now() };
}

export function ReaderTools({ episodeId, scenes, children }: { episodeId: string; scenes: { id: string; label: string }[]; children: ReactNode }) {
  const [size, setSize] = useState(defaultSize);
  const [progress, setProgress] = useState(0);
  const [showSize, setShowSize] = useState(false);
  const [status, setStatus] = useState("");
  const reduceMotion = useReducedMotion();
  const bookmarks = useBookmarks();
  const bookmarked = bookmarks.some((bookmark) => bookmark.episodeId === episodeId);
  const sheet = useRef<HTMLDivElement>(null);
  const sizeMount = useRef<HTMLDivElement>(null);
  const sizeTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const stored = Number(window.localStorage.getItem(storageKey));
      if (stored >= minSize && stored <= maxSize) setSize(stored);
    } catch {}
  }, []);

  useEffect(() => {
    const article = sheet.current;
    if (!article) return;
    const content = article;
    let pending: ReadingPosition | null = null;
    let timer = 0;
    let frame = 0;
    let restoreFrame = 0;
    let restoredFromHash = false;

    function measure() {
      const { top, height } = content.getBoundingClientRect();
      const distance = Math.max(1, height - window.innerHeight + readingLine() + 60);
      setProgress(Math.max(0, Math.min(100, Math.round((readingLine() - top) / distance * 100))));
    }

    function flush() {
      window.clearTimeout(timer);
      if (pending) saveContinuePosition(pending);
      pending = null;
    }

    function onScroll() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measure();
        if ((content.firstElementChild?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY) > readingLine()) return;
        pending = positionAt(content, episodeId);
        window.clearTimeout(timer);
        timer = window.setTimeout(flush, 300);
      });
    }

    function restore() {
      const hash = window.location.hash;
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const reloaded = !hash && navigation?.type === "reload" && new URL(navigation.name).pathname === window.location.pathname;
      const position = hash === "#bookmark" ? getBookmark(episodeId) : hash === "#resume" || reloaded ? getContinuePosition() : null;
      if (!position || position.episodeId !== episodeId) return;
      const line = content.querySelector<HTMLElement>(`[data-script-line="${position.line}"]`);
      if (!line) return;
      window.cancelAnimationFrame(restoreFrame);
      restoreFrame = window.requestAnimationFrame(() => {
        const bounds = line.getBoundingClientRect();
        window.scrollBy({ top: bounds.top + bounds.height * position.offset - readingLine(), behavior: "instant" });
        restoredFromHash = true;
        measure();
      });
    }

    function onVisibility() {
      if (document.visibilityState === "hidden") flush();
    }

    function onResize() {
      if (!restoredFromHash) restore();
      measure();
    }

    const resize = new ResizeObserver(onResize);
    resize.observe(content);
    restore();
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", flush);
    window.addEventListener("hashchange", restore);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      flush();
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(restoreFrame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("hashchange", restore);
      document.removeEventListener("visibilitychange", onVisibility);
      resize.disconnect();
    };
  }, [episodeId]);

  useEffect(() => {
    if (!showSize) return;
    function onPointer(event: PointerEvent) {
      if (!sizeMount.current?.contains(event.target as Node)) setShowSize(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") { setShowSize(false); sizeTrigger.current?.focus(); }
    }
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [showSize]);

  function changeSize(next: number) {
    setSize(next);
    try { window.localStorage.setItem(storageKey, String(next)); } catch {}
  }

  function jumpToScene(id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function toggleBookmark() {
    const position = sheet.current && positionAt(sheet.current, episodeId);
    const saved = bookmarked ? removeBookmark(episodeId) : position && saveBookmark(position);
    if (saved && !bookmarked && position) saveContinuePosition(position);
    setStatus(saved ? bookmarked ? "Bookmark removed" : "Place bookmarked" : "Bookmarks are unavailable in this browser");
  }

  return (
    <>
      <div className="reader-sheet" ref={sheet} style={{ fontSize: `${size * 0.010625}rem` }}>{children}</div>
      <motion.aside className="reader-dock" aria-label="Reading tools" initial={reduceMotion ? false : { opacity: 0, y: 10, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduceMotion ? 0 : .28, ease: dockEase }}>
        <div className="dock-tray">
          <button className="dock-button" type="button" aria-label={`Back to top, ${progress}% read`} title="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" })}>
            <span className="progress-ring" style={{ background: `conic-gradient(var(--foreground) ${progress}%, #ffffff33 0)` }}><ArrowUp size={13} aria-hidden="true" /></span>
            <span className="type-caption" aria-hidden="true">{progress}%</span>
          </button>
          <button className="dock-button" type="button" aria-pressed={bookmarked} onClick={toggleBookmark}>
            <Bookmark size={17} fill={bookmarked ? "currentColor" : "none"} aria-hidden="true" /><span>Bookmark</span>
          </button>
          {scenes.length > 0 && (
            <label className="dock-button dock-select">
              <BookOpen size={17} aria-hidden="true" />
              <span>Scenes</span>
              <select value="" onChange={(event) => jumpToScene(event.target.value)} aria-label="Jump to a scene">
                <option value="" disabled>Jump to a scene</option>
                {scenes.map(({ id, label }, index) => <option key={id} value={id}>{index + 1}. {label}</option>)}
              </select>
            </label>
          )}
          <div className="dock-size" ref={sizeMount}>
            <button className="dock-button dock-size-trigger" type="button" ref={sizeTrigger} aria-label="Script text size" aria-expanded={showSize} onClick={() => setShowSize(!showSize)}><Type size={18} aria-hidden="true" /></button>
            <AnimatePresence>
              {showSize && <motion.div className="reader-size" role="group" aria-label="Adjust script text size" initial={reduceMotion ? false : { opacity: 0, y: 4, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .19, ease: dockEase }}>
                <button type="button" onClick={() => changeSize(size - 10)} aria-label="Decrease text size" disabled={size <= minSize}><Minus size={17} aria-hidden="true" /></button>
                <span aria-live="polite">{size}%</span>
                <button type="button" onClick={() => changeSize(size + 10)} aria-label="Increase text size" disabled={size >= maxSize}><Plus size={17} aria-hidden="true" /></button>
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>
        <span className="sr-only" role="status">{status}</span>
      </motion.aside>
    </>
  );
}
