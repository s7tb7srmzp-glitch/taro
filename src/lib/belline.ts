import { BELLINE_BY_NO, TONE_MARK } from "../data/belline";
import type { BellineAnswer, BellineDraw } from "./types";

export const BELLINE_MAX = 3;
const BLUE = 53;
/** Charm cards: they take the edge off the bad cards around them. */
const CHARMS = [20, 45, 48];

/** The answer by the counselor's rules. No answer when only cards that depend on their neighbours were drawn. */
export function judgeBelline(cards: number[]): { answer?: BellineAnswer; reason: string } {
  const tones = cards.map((no) => BELLINE_BY_NO[no]?.tone);
  const good = tones.filter((t) => t === "good").length;
  const bad = tones.filter((t) => t === "bad").length;
  if (cards.length === 0) return { reason: "" };
  if (good + bad === 0) {
    return { reason: "주변 카드를 따라가는 카드만 나왔어요. 카드의 그림과 행성을 보고 O나 X를 골라 주세요." };
  }
  if (bad === 0) return { answer: "O", reason: "좋은 카드만 힘을 쓰고 있어요." };
  if (cards.includes(BLUE)) return { answer: "O", reason: "블루카드가 나쁜 카드를 좋은 힘으로 바꿔요." };
  const charm = cards.find((no) => CHARMS.includes(no));
  if (charm) return { answer: "O", reason: `부적카드(${BELLINE_BY_NO[charm].name})가 나쁜 기운을 중화해요.` };
  if (good === 0) return { answer: "X", reason: "나쁜 카드만 힘을 쓰고 있어요." };
  return bad >= good * 2
    ? { answer: "X", reason: "나쁜 카드 두 장이 좋은 카드 한 장을 이겨요." }
    : { answer: "O", reason: good > bad ? "좋은 카드가 더 많아요." : "좋은 카드 한 장이 나쁜 카드 한 장을 이겨요." };
}

/** What the counselor chose, or else what the rules say. */
export function bellineAnswer(draw: BellineDraw | undefined): BellineAnswer | undefined {
  if (!draw?.cards.length) return undefined;
  return draw.chosen ?? judgeBelline(draw.cards).answer;
}

/** Cards were picked but it is still open whether they say O or X. */
export function bellineUndecided(draw: BellineDraw | undefined): boolean {
  return !!draw?.cards.length && !bellineAnswer(draw);
}

export function bellineCardNames(draw: BellineDraw): string {
  return draw.cards.map((no) => `${no} ${BELLINE_BY_NO[no]?.name ?? "?"}`).join(", ");
}

/** The draw and its settled answer, as facts for a prompt. Empty when the deck was not used. */
export function bellineFactLines(draw: BellineDraw | undefined): string[] {
  const answer = bellineAnswer(draw);
  if (!draw || !answer) return [];
  return [
    `벨린 카드 (타로와 따로 뽑은 O/X 카드):`,
    ...draw.cards.map((no) => {
      const card = BELLINE_BY_NO[no];
      return `- ${no} ${card.name}${card.planet && ` (${card.planet})`}, ${TONE_MARK[card.tone]}: ${card.gist}`;
    }),
    ...(draw.question?.trim() ? [`벨린에 물은 것: ${draw.question.trim()}`] : []),
    `벨린의 답: ${answer} (${answer === "O" ? "그렇다" : "아니다"}). 상담사가 확정한 답입니다.`,
  ];
}

/** How the settled answer and the tarot share the work. */
export const BELLINE_RULES = [
  `벨린과 타로를 함께 읽는 법:`,
  `- 답은 벨린이, 이유는 타로가 맡습니다. 첫 메시지에서 "벨린 카드는 O로 나왔어요"처럼 답을 바로 말하고, 물은 말에 맞춰`,
  `  "받아들이는 쪽이에요"처럼 풀어 주세요. 이어서 타로 카드로 왜 그런지, 어떤 모습으로 그렇게 되는지를 들려줍니다.`,
  `- O와 X를 바꾸거나 "가능성이 조금 더 높아요"처럼 흐리지 않습니다. 타로가 반대로 보이면 답은 그대로 두고, 타로가 보여 주는`,
  `  걸림이나 여지를 그 답 안에서 설명하세요.`,
  `- 벨린 카드 한 장 한 장을 길게 풀이하지 말고, 답에 힘을 싣는 카드의 모습만 한두 문장으로 곁들이세요.`,
  `- X여도 겁주지 말고, 그러면 무엇을 하면 좋은지로 이어 주세요. 카드가 그렇게 나왔다고 말하되 실제 결과를 약속하지는 않습니다.`,
];
