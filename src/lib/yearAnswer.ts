import { CARDS_BY_ID } from "../data/cards";
import { CARD_CORE } from "../data/cardCore";
import type { SpreadTemplate } from "../data/spreads";
import { LOVE_STATUSES } from "./loveStatus";

/** Cards where something is settled, revealed or turned over: 수레바퀴, 정의, 죽음, 탑, 태양, 심판, 세계, 소드 에이스, 소드 10, 컵 8. */
const TURNING_CARDS = new Set([
  "major-10", "major-11", "major-13", "major-16", "major-19", "major-20", "major-21", "pip-swords-01", "pip-swords-10",
  "pip-cups-08",
]);

/** Which way the month moves, read from the counselor's own card directions. */
const MOVES: { name: string; directions: string[] }[] = [
  { name: "내담자가 먼저 움직이는 달", directions: ["주인공에게서 밖으로"] },
  {
    name: "상대나 바깥에서 다가오는 달",
    directions: ["밖에서 주인공에게", "과거에서 주인공에게", "밖에서 돌아오길 기다려요"],
  },
  { name: "서로 가까워지는 달", directions: ["서로 오가요"] },
  { name: "내 뜻과 상관없이 일이 빨라지는 달", directions: ["밖에서 빠르게 밀려와요"] },
  {
    name: "서두르지 않는 것이 나은 달",
    directions: [
      "멈춰 있어요", "안으로", "안에서 흔들려요", "안에서 붙잡혀요", "밖에서 와도 못 봐요", "숨기고 움직여요",
      "여럿 중에 골라요", "서로 부딪혀요", "밖으로 밀려나요",
    ],
  },
];

export function monthsByMove(spread: SpreadTemplate, placements: Record<string, string>): string[] {
  const months = spread.positions.filter((p) => /^m\d+$/.test(p.id) && placements[p.id]);
  const line = (name: string, picked: typeof months) =>
    `- ${name}: ${picked.map((p) => `${p.label}(${CARDS_BY_ID[placements[p.id]].nameKo})`).join(", ") || "없음"}`;
  const turns = (cardId: string) => TURNING_CARDS.has(cardId);
  return [
    line("결론이 드러나거나 상황이 바뀌는 달", months.filter((p) => turns(placements[p.id]))),
    ...MOVES.map(({ name, directions }) =>
      line(
        name,
        months.filter((p) => !turns(placements[p.id]) && directions.includes(CARD_CORE[placements[p.id]].direction)),
      ),
    ),
  ];
}

/** Reading the thirteen cards as one connected year. */
export function yearStoryRules(): string[] {
  return [
    `[한 해의 이야기] 열두 장을 따로 읽지 말고, 먼저 총운 아래 하나의 이야기로 이어 읽으세요.`,
    `- 이어진 두세 달을 묶어 무엇이 자라고, 흐려지고, 식고, 드러나는지 봅니다. 앞 달의 기운은 다음 달로`,
    `  넘어갑니다. 흐릿한 달 다음에 시큰둥한 달이 오고 결론이 드러나는 달이 오면, 흐릿한 채로 두었을 때 식어서`,
    `  그때 결론이 난다는 이야기입니다. 밝은 카드라도 앞이 식어 있었다면 좋은 결과만 뜻하지 않습니다.`,
    `- 이야기가 갈리는 때(정해지는 때)를 하나 찾고, 그 앞과 뒤를 다르게 읽습니다. 뒤의 달을 앞의 달과 같은`,
    `  상황으로 되풀이하지 않습니다.`,
    `- 내담자가 무언가를 했다고 전제하지는 않습니다. "그때까지 정해지지 않았다면"처럼 조건으로 이으세요.`,
  ];
}

/**
 * What a year reading must settle: the client's own question, with the months that answer it. Shared by
 * the chat reading and the report.
 */
export function yearAnswerRules(
  spread: SpreadTemplate,
  /** Adds the months sorted by the direction of their card. Left out in chat, where the reading decides. */
  placements?: Record<string, string>,
): string[] {
  return [
    ...yearStoryRules(),
    ``,
    `[질문에 대한 답] 내담자가 가장 알고 싶은 것에 분명히 답하는 것이 이 상담의 목적입니다.`,
    ...(placements
      ? [
          `앱이 카드의 방향으로 나눈 달입니다:`,
          ...monthsByMove(spread, placements),
          `- 이 표로 "누가 먼저 움직이는 쪽인지"와 "언제가 좋은지"를 정하세요. 총운의 방향도 함께 봅니다. 표는 방향만`,
          `  나눈 것이니, 뜻이 성급하거나 거칠거나 상처를 주는 카드의 달은 권하지 마세요.`,
        ]
      : [`- 리딩에서 읽은 한 해의 이야기로 누가 먼저 움직이는 쪽인지, 언제가 좋은지를 정하세요.`]),
    `- 시작하거나 말을 꺼내기 좋은 달은 흐려지고 식는 달, 결론이 드러나는 달보다 앞에서 고르세요. 결론이 드러나는`,
    `  달은 결과를 보는 때이지 새로 시작하는 때가 아닙니다.`,
    `- 답에는 이 다섯 가지를 모두 넣으세요: (1) 어느 쪽인지 한쪽으로, (2) 가장 좋은 달 하나와 그다음 달 하나,`,
    `  (3) 피하는 것이 나은 달, (4) 그때 어떻게 하면 좋은지 실제로 할 수 있는 말이나 행동 하나,`,
    `  (5) 언제쯤 정해지고, 그대로 두면 어느 쪽으로 기우는지.`,
    `- "내담자님이든 상대든", "어느 쪽에서든"처럼 양쪽을 다 말하는 것은 답이 아닙니다. 달 문단에서도 카드의`,
    `  방향대로 누가 움직이는지 한쪽으로 쓰세요.`,
    `- 때와 방법은 분명하게 말하고, 그 결과(사귀게 된다, 합격한다)만 약속하지 않습니다. 결과를 약속할 수 없다는`,
    `  이유로 답을 미루거나 "지켜보세요"로 끝내지 마세요.`,
    ...(spread.id === "new-year-love"
      ? [
          `- 관계 상태마다 반드시 답할 것 (사연의 질문이 더 구체적이면 그 질문이 먼저. 썸은 아래대로):`,
          ...LOVE_STATUSES.map((s) => `  · ${s.name}: ${s.asks}`),
          `- 썸 사연이면 상담사 메모의 "주의점"에 "썸 상대와의 결과는 쓰리 카드로 따로 보는 것이 정확해요"라고 적으세요.`,
        ]
      : [`- 사연에 구체적인 질문이 없으면 가장 힘이 되는 달과 조심할 달, 그때의 태도로 답하세요.`]),
  ];
}
