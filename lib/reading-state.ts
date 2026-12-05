"use client";

import { useSyncExternalStore } from "react";
import { episodeById } from "./episodes";

export type ReadingPosition = { episodeId: string; line: number; offset: number; updatedAt: number };

const continueKey = "friends-scripts:continue:v1";
const bookmarkKey = "friends-scripts:bookmarks:v1";
const updateEvent = "friends-scripts:reading-change";

function isPosition(value: unknown): value is ReadingPosition {
  if (!value || typeof value !== "object") return false;
  const position = value as Partial<ReadingPosition>;
  return typeof position.episodeId === "string" && episodeById.has(position.episodeId) &&
    typeof position.line === "number" && Number.isInteger(position.line) && position.line >= 0 &&
    typeof position.offset === "number" && position.offset >= 0 && position.offset <= 1 &&
    typeof position.updatedAt === "number" && Number.isFinite(position.updatedAt);
}

function read(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function parse(value: string | null): unknown {
  if (!value) return null;
  try { return JSON.parse(value); } catch { return null; }
}

function parseBookmarks(value: string | null): ReadingPosition[] {
  const data = parse(value);
  return Array.isArray(data) ? data.filter(isPosition) : [];
}

function write(key: string, data: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch { return false; }
  window.dispatchEvent(new Event(updateEvent));
  return true;
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(updateEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(updateEvent, listener);
  };
}

const readContinue = () => read(continueKey);
const readBookmarks = () => read(bookmarkKey);
const emptySnapshot = () => null;

export function getContinuePosition() {
  const data = parse(readContinue());
  return isPosition(data) ? data : null;
}

export function saveContinuePosition(position: ReadingPosition) {
  const previous = getContinuePosition();
  if (previous && previous.updatedAt > position.updatedAt) return;
  if (previous?.episodeId === position.episodeId && previous.line === position.line && Math.abs(previous.offset - position.offset) < 0.02) return;
  write(continueKey, position);
}

export function getBookmark(episodeId: string) {
  return parseBookmarks(readBookmarks()).find((position) => position.episodeId === episodeId);
}

export function saveBookmark(position: ReadingPosition) {
  const other = parseBookmarks(readBookmarks()).filter((item) => item.episodeId !== position.episodeId);
  return write(bookmarkKey, [position, ...other]);
}

export function removeBookmark(episodeId: string) {
  return write(bookmarkKey, parseBookmarks(readBookmarks()).filter((item) => item.episodeId !== episodeId));
}

export function useContinuePosition() {
  const data = parse(useSyncExternalStore(subscribe, readContinue, emptySnapshot));
  return isPosition(data) ? data : null;
}

export function useBookmarks() {
  return parseBookmarks(useSyncExternalStore(subscribe, readBookmarks, emptySnapshot));
}
