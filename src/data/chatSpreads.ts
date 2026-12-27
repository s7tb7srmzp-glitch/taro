import { isYearSpread } from "../lib/year";
import { SPREADS, yearSpread, type SpreadTemplate } from "./spreads";

/**
 * Spreads commonly used in general readings. They are offered in the chat-consultation mode only, on
 * top of the registered SPREADS; study mode's list is unchanged.
 */
export const GENERAL_SPREADS: SpreadTemplate[] = [
  yearSpread(
    "new-year-love",
    "신년 연애운 — 총운과 12개월",
    "한 해의 전반적인 연애·애정운을 총운 1장과 1~12월로 본다. 썸 상대와의 결과는 쓰리 카드가 알맞다.",
    "연애 총운",
  ),
  {
    id: "situation-advice",
    name: "상황·조언·결과 배열법",
    summary: "지금 상황, 해야 할 것, 그 결과를 3장으로 빠르게 본다.",
    boardAspect: 2.6,
    positions: [
      { id: "situation", label: "지금 상황", x: 18, y: 50, weight: 2 },
      { id: "advice", label: "내가 취할 행동·조언", x: 50, y: 50, weight: 3 },
      { id: "outcome", label: "그렇게 했을 때의 결과", x: 82, y: 50, weight: 3 },
    ],
  },
  {
    id: "five-cross",
    name: "파이브 카드 십자 배열법",
    summary: "현재·원인·장애·조언·결과를 5장으로 정리하는 범용 배열.",
    boardAspect: 1.2,
    positions: [
      { id: "present", label: "현재 상황", x: 50, y: 50, weight: 3 },
      { id: "cause", label: "원인 / 지나온 흐름", x: 17, y: 50, weight: 2 },
      { id: "obstacle", label: "장애 / 주의할 점", x: 83, y: 50, weight: 2 },
      { id: "advice", label: "조언", x: 50, y: 12, weight: 2 },
      { id: "outcome", label: "예상되는 결과", x: 50, y: 88, weight: 3 },
    ],
  },
  {
    id: "reunion",
    name: "재회 배열법",
    summary: "헤어진 상대와의 재회 가능성과 내가 할 일을 6장으로 본다.",
    boardAspect: 1.6,
    positions: [
      { id: "me", label: "지금 나의 마음", x: 18, y: 25, weight: 2 },
      { id: "partner", label: "지금 상대방의 마음", x: 82, y: 25, weight: 3 },
      { id: "cause", label: "헤어진 근본 원인", x: 50, y: 25, weight: 2 },
      { id: "obstacle", label: "재회를 막는 것", x: 18, y: 78, weight: 2 },
      { id: "advice", label: "내가 해야 할 것", x: 50, y: 78, weight: 2 },
      { id: "outcome", label: "재회 가능성과 흐름 (3~6개월)", x: 82, y: 78, weight: 3 },
    ],
  },
  {
    id: "new-love",
    name: "새 인연 연애운 배열법",
    summary: "솔로·새로운 인연의 시기와 모습을 5장으로 본다.",
    boardAspect: 1.8,
    positions: [
      { id: "me", label: "지금 나의 연애 상태", x: 10, y: 60, weight: 2 },
      { id: "block", label: "인연을 막고 있는 것", x: 30, y: 30, weight: 2 },
      { id: "person", label: "다가올 인연의 모습", x: 50, y: 60, weight: 3 },
      { id: "meeting", label: "만나게 되는 계기·장소", x: 70, y: 30, weight: 2 },
      { id: "advice", label: "내가 할 일", x: 90, y: 60, weight: 2 },
    ],
  },
  {
    id: "career",
    name: "직업·이직운 배열법",
    summary: "현재 직장, 강점, 장애, 기회, 결과를 5장으로 본다.",
    boardAspect: 1.8,
    positions: [
      { id: "current", label: "현재 직장·일의 상태", x: 10, y: 60, weight: 2 },
      { id: "strength", label: "내가 가진 강점", x: 30, y: 30, weight: 1 },
      { id: "obstacle", label: "걸림돌 / 주의할 점", x: 50, y: 60, weight: 2 },
      { id: "chance", label: "다가오는 기회", x: 70, y: 30, weight: 2 },
      { id: "outcome", label: "결과 (이직·취업·승진 흐름)", x: 90, y: 60, weight: 3 },
    ],
  },
  {
    id: "money",
    name: "금전운 배열법",
    summary: "재물 흐름, 새는 곳, 기회, 조언을 4장으로 본다.",
    boardAspect: 3,
    positions: [
      { id: "current", label: "현재 금전 상황", x: 12, y: 50, weight: 2 },
      { id: "leak", label: "돈이 새는 곳 / 위험", x: 37, y: 50, weight: 2 },
      { id: "chance", label: "들어오는 기회", x: 63, y: 50, weight: 2 },
      { id: "outcome", label: "앞으로의 흐름과 조언", x: 88, y: 50, weight: 3 },
    ],
  },
  {
    id: "weekly",
    name: "주간 운세 배열법",
    summary: "이번 주 요일별 흐름을 7장으로 본다.",
    boardAspect: 2,
    positions: [
      { id: "mon", label: "월요일", x: 8, y: 25, weight: 2 },
      { id: "tue", label: "화요일", x: 36, y: 25, weight: 2 },
      { id: "wed", label: "수요일", x: 64, y: 25, weight: 2 },
      { id: "thu", label: "목요일", x: 92, y: 25, weight: 2 },
      { id: "fri", label: "금요일", x: 22, y: 78, weight: 2 },
      { id: "sat", label: "토요일", x: 50, y: 78, weight: 2 },
      { id: "sun", label: "일요일", x: 78, y: 78, weight: 2 },
    ],
  },
  {
    id: "twelve-houses",
    name: "12하우스 (조디악) 배열법",
    summary: "삶의 12개 영역을 한 번에 훑는 종합운 배열.",
    boardAspect: 1.25,
    positions: [
      { id: "h1", label: "1하우스: 나 자신", x: 8, y: 12, weight: 3 },
      { id: "h2", label: "2하우스: 돈·재산", x: 36, y: 12, weight: 2 },
      { id: "h3", label: "3하우스: 소통·형제", x: 64, y: 12, weight: 2 },
      { id: "h4", label: "4하우스: 가정", x: 92, y: 12, weight: 2 },
      { id: "h5", label: "5하우스: 연애·즐거움", x: 8, y: 50, weight: 2 },
      { id: "h6", label: "6하우스: 일상·건강", x: 36, y: 50, weight: 2 },
      { id: "h7", label: "7하우스: 관계·결혼", x: 64, y: 50, weight: 2 },
      { id: "h8", label: "8하우스: 변화·깊은 문제", x: 92, y: 50, weight: 1 },
      { id: "h9", label: "9하우스: 배움·이동", x: 8, y: 88, weight: 1 },
      { id: "h10", label: "10하우스: 직업·성취", x: 36, y: 88, weight: 2 },
      { id: "h11", label: "11하우스: 친구·희망", x: 64, y: 88, weight: 1 },
      { id: "h12", label: "12하우스: 숨은 일·내면", x: 92, y: 88, weight: 1 },
    ],
  },
];

/** "올해" is wrong for a year read in December. Only chat consultation renames it; study mode keeps its labels. */
function renameYearLabels(spread: SpreadTemplate): SpreadTemplate {
  if (!isYearSpread(spread.id)) return spread;
  const rename = (text: string) => text.replace(/올해 /g, "");
  return {
    ...spread,
    summary: rename(spread.summary),
    positions: spread.positions.map((p) => ({ ...p, label: rename(p.label) })),
  };
}

/** The three-card spread, whose positions are named for each story. */
export const NAMED_SPREAD_ID = "three-card";

function describeNamedSpread(spread: SpreadTemplate): SpreadTemplate {
  if (spread.id !== NAMED_SPREAD_ID) return spread;
  return { ...spread, name: "쓰리 카드", summary: "세 자리를 사연에 맞게 정해서 보는 3장 배열. 과거·현재·미래로도 볼 수 있다." };
}

const ALL_SPREADS = [...SPREADS.map(renameYearLabels).map(describeNamedSpread), ...GENERAL_SPREADS];

/** Situation, advice, outcome is now one way to name the three-card spread; the id stays for saved consultations. */
export const CHAT_SPREADS: SpreadTemplate[] = ALL_SPREADS.filter((s) => s.id !== "situation-advice");

export const CHAT_SPREADS_BY_ID: Record<string, SpreadTemplate> = Object.fromEntries(ALL_SPREADS.map((s) => [s.id, s]));

/** A chat spread with the counselor's own position names, when they gave some. A blank name keeps the usual one. */
export function chatSpread(spreadId: string | null | undefined, names?: string[]): SpreadTemplate | undefined {
  const spread = spreadId ? CHAT_SPREADS_BY_ID[spreadId] : undefined;
  if (!spread || spread.id !== NAMED_SPREAD_ID || !names?.some((n) => n.trim())) return spread;
  return {
    ...spread,
    positions: spread.positions.map((p, i) => {
      const name = names[i]?.trim();
      return name ? { ...p, label: name, named: true } : p;
    }),
  };
}
