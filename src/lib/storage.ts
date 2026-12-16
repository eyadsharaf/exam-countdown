import type { Board, Exam, Session } from './types';
import { isValidDate } from './dates';
import { newId } from './id';

const STORE_FILE = 'exams.json';
const STORE_KEY = 'exams';
const LOCAL_KEY = 'exam-countdown.exams.v1';
const PREF_PREFIX = 'exam-countdown.pref.';

/** True inside the Tauri desktop app (false in a normal browser tab). */
export function isTauri(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

/** Coerce unknown data (e.g. a hand-edited JSON file) into a clean exam list. */
export function normalizeExams(input: unknown): Exam[] {
  if (!Array.isArray(input)) return [];
  const out: Exam[] = [];
  const seenIds = new Set<string>();
  for (const raw of input) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
    const date = str(r.date);
    if (!isValidDate(date) || !str(r.subject)) continue;
    const board = str(r.board);
    const session = str(r.session);
    let id = str(r.id);
    if (!id || seenIds.has(id)) id = newId();
    seenIds.add(id);
    out.push({
      id,
      subject: str(r.subject),
      category: str(r.category) || 'Other',
      paperTitle: str(r.paperTitle),
      pill: str(r.pill),
      date,
      board: board === 'Cambridge' || board === 'Edexcel' ? (board as Board) : 'Other',
      code: str(r.code),
      session: session === 'AM' || session === 'PM' ? (session as Session) : 'AM',
      duration: str(r.duration),
    });
  }
  return out;
}

export type LoadResult =
  | { status: 'loaded'; exams: Exam[] }
  | { status: 'empty' }
  | { status: 'error'; error: unknown };

/**
 * Reads the saved exams. `empty` means nothing was saved yet (first launch).
 * `error` means something is saved but could not be read — never treat that
 * as a fresh start, or the defaults would overwrite the user's list.
 */
export async function loadExams(): Promise<LoadResult> {
  try {
    let saved: unknown;
    if (isTauri()) {
      const { load } = await import('@tauri-apps/plugin-store');
      const store = await load(STORE_FILE, { autoSave: false });
      saved = await store.get<unknown>(STORE_KEY);
    } else {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      saved = raw === null ? undefined : JSON.parse(raw);
    }
    if (saved === undefined || saved === null) return { status: 'empty' };
    if (!Array.isArray(saved)) {
      return { status: 'error', error: new TypeError('Saved exams are not a list') };
    }
    return { status: 'loaded', exams: normalizeExams(saved) };
  } catch (error) {
    return { status: 'error', error };
  }
}

/** Persists the list. Resolves to false when the write failed (the list stays in memory). */
export async function saveExams(exams: Exam[]): Promise<boolean> {
  try {
    if (isTauri()) {
      const { load } = await import('@tauri-apps/plugin-store');
      const store = await load(STORE_FILE, { autoSave: false });
      await store.set(STORE_KEY, exams);
      await store.save();
    } else {
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(exams));
    }
    return true;
  } catch (error) {
    console.warn('Could not save exams', error);
    return false;
  }
}

/** Small UI preferences (filter, layout) — localStorage in both environments. */
export function loadPref(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(PREF_PREFIX + key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function savePref(key: string, value: string): void {
  try {
    window.localStorage.setItem(PREF_PREFIX + key, value);
  } catch {
    /* preferences are non-critical */
  }
}
