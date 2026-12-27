import type { SessionInfo } from "./types";

/** Spreads with one overall card and twelve months. */
const YEAR_SPREAD_IDS = new Set(["new-year-12", "new-year-money", "new-year-career", "new-year-love"]);

export function isYearSpread(spreadId: string): boolean {
  return YEAR_SPREAD_IDS.has(spreadId);
}

/** The year being read: named in the story, or judged from the date (November on means the next year). */
export function targetYear({ question, date }: SessionInfo): number {
  const named = question.match(/20\d{2}(?=\s*년)/)?.[0];
  if (named) return Number(named);
  const [year, month] = date.split("-").map(Number);
  const base = year || new Date().getFullYear();
  if (/내년/.test(question)) return base + 1;
  return month >= 11 ? base + 1 : base;
}

/**
 * "올해" sent in December means the year that is ending. When the reading is for a later year, says
 * "새해" instead, which takes the same particles.
 */
export function withoutThisYear(text: string, session: SessionInfo): string {
  const current = Number(session.date.slice(0, 4)) || new Date().getFullYear();
  return targetYear(session) > current ? text.replace(/올해/g, "새해") : text;
}
