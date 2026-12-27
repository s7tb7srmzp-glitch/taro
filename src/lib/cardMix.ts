import type { SpreadTemplate } from "../data/spreads";
import { CARDS_BY_ID, type Suit } from "../data/cards";

/** Below this many cards there is too little to say which element dominates. */
const MIN_CARDS = 8;

const ELEMENTS: { suit: Suit; name: string; theme: string }[] = [
  { suit: "wands", name: "불(완즈)", theme: "의욕·도전·일의 추진" },
  { suit: "cups", name: "물(컵)", theme: "감정·관계·마음" },
  { suit: "swords", name: "공기(소드)", theme: "생각·판단·갈등·고민" },
  { suit: "pentacles", name: "흙(펜타클)", theme: "돈·현실·기반·몸" },
];

export interface CardMix {
  counts: { name: string; theme: string; count: number }[];
  dominant: { name: string; theme: string }[];
  minorCount: number;
  majorCount: number;
  /** The card the whole reading hangs on: the year's overall card, or the core position. */
  anchor?: { label: string; card: string };
  /** Months that drew a major or court card. */
  keyMonths: { month: string; card: string; type: "메이저" | "코트" }[];
}

/** Counted here rather than by the AI, so the numbers in a reading are always right. */
export function analyzeCardMix(spread: SpreadTemplate, placements: Record<string, string>): CardMix | null {
  const placed = spread.positions.flatMap((p) => {
    const card = CARDS_BY_ID[placements[p.id]];
    return card ? [{ position: p, card }] : [];
  });
  if (placed.length < MIN_CARDS) return null;

  const counts = ELEMENTS.map((e) => ({
    name: e.name,
    theme: e.theme,
    count: placed.filter((x) => x.card.suit === e.suit).length,
  }));
  const max = Math.max(...counts.map((c) => c.count));
  const anchor =
    placed.find((x) => x.position.id === "overall") ??
    (spread.id === "new-year-fortune" ? placed.find((x) => x.position.id === "outcome") : undefined) ??
    placed.find((x) => x.position.weight === 3);

  return {
    counts,
    dominant: max > 0 ? counts.filter((c) => c.count === max) : [],
    minorCount: placed.filter((x) => x.card.suit).length,
    majorCount: placed.filter((x) => x.card.arcana === "major").length,
    anchor: anchor && { label: anchor.position.label, card: anchor.card.nameKo },
    keyMonths: placed.flatMap(({ position, card }) => {
      const month = position.label.match(/\d+월/)?.[0];
      if (!month || card.arcana === "pip") return [];
      return [{ month, card: card.nameKo, type: card.arcana === "major" ? ("메이저" as const) : ("코트" as const) }];
    }),
  };
}

export function formatElementCounts(mix: CardMix): string {
  return `${mix.counts.map((c) => `${c.name} ${c.count}`).join(", ")} / 메이저 ${mix.majorCount}장`;
}

/** Reading instructions built from the card counts. */
export function cardMixPromptLines(mix: CardMix): string[] {
  const dominant = mix.dominant.map((d) => `${d.name} — ${d.theme}`).join(" / ");
  return [
    `[카드 구성 — 앱이 직접 센 값이니 숫자를 바꾸지 마세요]`,
    `원소(수트가 있는 마이너 카드 ${mix.minorCount}장): ${formatElementCounts(mix)}`,
    dominant ? `가장 많은 원소: ${dominant}` : `수트 카드가 없고 모두 메이저입니다. 큰 전환의 흐름을 중심으로 읽으세요.`,
    ...(mix.anchor ? [`중심 카드: ${mix.anchor.label} = ${mix.anchor.card}`] : []),
    `핵심결론(첫 채팅) 규칙: 가장 많이 나온 원소의 기운을 "지금 가장 크게 고민되는 부분이자 이번 흐름의`,
    `중심 기운"으로 보고, 중심 카드와 자연스럽게 연결해 쓰세요. 원소가 둘 이상 같으면 함께 다루세요.`,
    `원소 이름만 던지지 말고 내담자의 사연에 맞춰 쉬운 말로 풀어 주세요.`,
    ...(mix.keyMonths.length
      ? [
          `자세히 볼 달: ${mix.keyMonths.map((m) => `${m.month}(${m.type} · ${m.card})`).join(", ")}`,
          `- 위의 달은 3~5문장(공백 포함 150~250자)으로 자세히 쓰고, 중심 카드의 흐름이 그 달에 어떻게`,
          `  이어지는지 반드시 말하세요. 코트 카드는 만나게 될 사람이나 취할 태도일 가능성으로 읽으세요.`,
          `- 나머지 달은 1~2문장으로 짧게 쓰세요. 이 분량 규칙은 다른 글자 수 제한보다 우선합니다.`,
        ]
      : []),
  ];
}
