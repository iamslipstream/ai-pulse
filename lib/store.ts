'use client';

const SAVED_KEY = 'ai-pulse:saved';
const COMPARE_KEY = 'ai-pulse:compare';

export const SAVED_EVENT = 'ai-pulse:saved-changed';
export const COMPARE_EVENT = 'ai-pulse:compare-changed';

function read(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function write(key: string, value: string[], event: string) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(event));
}

export function getSaved(): string[] {
  return read(SAVED_KEY);
}

export function isSaved(id: string): boolean {
  return getSaved().includes(id);
}

export function toggleSaved(id: string): string[] {
  const cur = getSaved();
  const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
  write(SAVED_KEY, next, SAVED_EVENT);
  return next;
}

export function getCompare(): string[] {
  return read(COMPARE_KEY);
}

export function isInCompare(id: string): boolean {
  return getCompare().includes(id);
}

export const COMPARE_MAX = 3;

export function toggleCompare(id: string): string[] {
  const cur = getCompare();
  let next: string[];
  if (cur.includes(id)) {
    next = cur.filter((x) => x !== id);
  } else if (cur.length >= COMPARE_MAX) {
    next = [...cur.slice(1), id];
  } else {
    next = [...cur, id];
  }
  write(COMPARE_KEY, next, COMPARE_EVENT);
  return next;
}

export function clearCompare(): void {
  write(COMPARE_KEY, [], COMPARE_EVENT);
}
