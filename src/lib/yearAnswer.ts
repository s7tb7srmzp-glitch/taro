import { CARDS_BY_ID } from "../data/cards";
import { CARD_CORE } from "../data/cardCore";
import type { SpreadTemplate } from "../data/spreads";
import { LOVE_STATUSES } from "./loveStatus";

/** Which way the month moves, read from the counselor's own card directions. */
const MOVES: { name: string; directions: string[] }[] = [
  { name: "내담자가 먼저 움직이는 달", directions: ["주인공에게서 밖으로"] },
  {
    name: "상대나 바깥에서 다가오는 달",
    directions: ["밖에서 주인공에게", "과거에서 주인공에게", "밖에서 돌아오길 기다려요"],
  },
  { name: "서로 가까워지거나 일이 빨라지는 달", directions: ["서로 오가요", "빠르게 움직여요"] },
  {
    name: "서두르지 않는 것이 나은 달",
    directions: [
      "멈춰 있어요", "안으로", "안에서 흔들려요", "안에서 붙잡혀요", "밖에서 와도 못 봐요", "숨기고 움직여요",
      "여럿 중에 골라요", "서로 부딪혀요", "밖으로 밀려나요",
    ],
  },
];

export function monthsByMove(spread: SpreadTemplate, placements: Record<string, string>): string[] {
  return MOVES.map(({ name, directions }) => {
    const months = spread.positions
      .filter((p) => /^m\d+$/.test(p.id) && directions.includes(CARD_CORE[placements[p.id]]?.direction))
      .map((p) => `${p.label}(${CARDS_BY_ID[placements[p.id]].nameKo})`);
    return `- ${name}: ${months.join(", ") || "없음"}`;
  });
}

/**
 * What a year reading must settle: the client's own question, with the months that answer it. Shared by
 * the chat reading and the report.
 */
export function yearAnswerRules(spread: SpreadTemplate, placements: Record<string, string>): string[] {
  return [
    `[질문에 대한 답] 내담자가 가장 알고 싶은 것에 분명히 답하는 것이 이 상담의 목적입니다.`,
    `앱이 카드의 방향으로 나눈 달입니다:`,
    ...monthsByMove(spread, placements),
    `- 이 표로 "누가 먼저 움직이는 쪽인지"와 "언제가 좋은지"를 정하세요. 총운의 방향도 함께 봅니다. 표는 방향만`,
    `  나눈 것이니, 뜻이 성급하거나 거칠거나 상처를 주는 카드의 달은 권하지 마세요.`,
    `- 답에는 이 네 가지를 모두 넣으세요: (1) 어느 쪽인지 한쪽으로, (2) 가장 좋은 달 하나와 그다음 달 하나,`,
    `  (3) 피하는 것이 나은 달, (4) 그때 어떻게 하면 좋은지 실제로 할 수 있는 말이나 행동 하나.`,
    `- "내담자님이든 상대든", "어느 쪽에서든"처럼 양쪽을 다 말하는 것은 답이 아닙니다. 달 문단에서도 카드의`,
    `  방향대로 누가 움직이는지 한쪽으로 쓰세요.`,
    `- 때와 방법은 분명하게 말하고, 그 결과(사귀게 된다, 합격한다)만 약속하지 않습니다. 결과를 약속할 수 없다는`,
    `  이유로 답을 미루거나 "지켜보세요"로 끝내지 마세요.`,
    ...(spread.id === "new-year-love"
      ? [
          `- 관계 상태마다 반드시 답할 것 (사연의 질문이 더 구체적이면 그 질문이 먼저):`,
          ...LOVE_STATUSES.map((s) => `  · ${s.name}: ${s.asks}`),
        ]
      : [`- 사연에 구체적인 질문이 없으면 가장 힘이 되는 달과 조심할 달, 그때의 태도로 답하세요.`]),
  ];
}
