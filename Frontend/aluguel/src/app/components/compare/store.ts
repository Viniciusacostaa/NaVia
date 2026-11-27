"use client";

import { useSyncExternalStore } from "react";

/** Seleção de comparação persistida em localStorage e sincronizada entre abas. */
export const COMPARE_LIMIT = 3;
const KEY = "apexspecs:compare";
const EVENT = "apexspecs:compare";
const EMPTY: string[] = [];

let cacheRaw: string | null = null;
let cacheValue: string[] = EMPTY;

export function readCompare(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return cacheValue;
  }
  if (raw === cacheRaw) return cacheValue;
  cacheRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cacheValue = Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string").slice(0, COMPARE_LIMIT) : EMPTY;
  } catch {
    cacheValue = EMPTY;
  }
  return cacheValue;
}

function write(next: string[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next.slice(0, COMPARE_LIMIT)));
  } catch {
    /* armazenamento indisponível — mantém só em memória */
    cacheRaw = null;
    cacheValue = next.slice(0, COMPARE_LIMIT);
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(callback: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && callback();
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCompare() {
  const list = useSyncExternalStore(subscribe, readCompare, () => EMPTY);
  return {
    list,
    has: (slug: string) => list.includes(slug),
    isFull: list.length >= COMPARE_LIMIT,
    toggle: (slug: string) => {
      const cur = readCompare();
      if (cur.includes(slug)) write(cur.filter((s) => s !== slug));
      else if (cur.length < COMPARE_LIMIT) write([...cur, slug]);
      else write([...cur.slice(1), slug]);
    },
    set: (slugs: string[]) => write(slugs),
    clear: () => write([]),
  };
}
