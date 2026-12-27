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

/** Whether the client asked something of their own, beyond "2027년 신년운세가 궁금해요". */
export function hasOwnQuestion({ question }: SessionInfo): boolean {
  const own = question
    .replace(/20\d{2}\s*년(도)?|내년|올해|새해|신년|(한\s*해|일\s*년)(가|는|를|은|이|을)?|(저|나|제)(에게|한테|게)/g, " ")
    .replace(/(전체|전반|종합)(적인|적으로|적|이|을)?|제|저의|나의|내/g, " ")
    .replace(/(연애|애정|금전|재물|직장|사업|건강)?\s*(운세|운|총운|흐름)(이|가|은|는|을|를|도)?/g, " ")
    .replace(/(어떤|어떨|어떻게)(\s*(해가|해|될지|되는지|흘러갈지|될까요?|까요))*/g, " ")
    .replace(/(좀|한번|너무|정말)?\s*(궁금(해요|합니다|해서요?|하네요)?|봐\s*주세요|보고\s*싶어요|알고\s*싶어요|알려\s*주세요|부탁(드려요|드립니다|해요)?)/g, " ")
    .replace(/(타로|신점|점|리딩|풀이|상담|해석|안녕하세요|흐름)(이|가|은|는|을|를|으로|로)?/g, " ")
    .replace(/[\s.,!?~·:()"'“”-]/g, "");
  return own.length > 1;
}
