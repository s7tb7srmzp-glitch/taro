import { CARDS_BY_ID } from "../data/cards";
import { cardCoreText } from "../data/cardCore";
import type { SpreadTemplate } from "../data/spreads";
import { SAMPLE_WORDS_RULES, parseSections, requireApiKey, runToCompletion, type ChatMessage } from "./ai";
import type { SessionInfo, YearReport } from "./types";
import { loveStatusRules } from "./loveStatus";
import { hasOwnQuestion, targetYear } from "./year";
import { monthsByMove, yearAnswerRules, yearStoryRules } from "./yearAnswer";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const LABELS = ["새해문장", "총운", "질문한마디", "질문답", "질문달", ...MONTHS.flatMap((m) => [`${m}월한마디`, `${m}월`]),
  ...[1, 2, 3].flatMap((n) => [`시기${n}달`, `시기${n}이유`]),
  "전환달",
  "핵심조언",
  "맺는말",
  "읽기",
];

const TOPICS: Record<string, string> = {
  "new-year-12": "한 해의 전반적인 운",
  "new-year-money": "돈과 살림의 운. 모든 카드를 돈과 관련지어 읽습니다",
  "new-year-career": "일과 직장의 운. 모든 카드를 일과 관련지어 읽습니다",
  "new-year-love": "연애와 애정의 운. 모든 카드를 사랑과 관계에 관련지어 읽습니다",
};

/** What the three groups of months to remember are called, in order. */
export function momentNames(spreadId: string): [string, string, string] {
  if (spreadId === "new-year-love") return ["마음을 열 시기", "마음을 살필 시기", "관계가 깊어질 시기"];
  if (spreadId === "new-year-career") return ["기회를 잡을 시기", "신중할 시기", "성과에 집중할 시기"];
  return ["기회에 주목할 시기", "신중할 시기", "결실에 집중할 시기"];
}

export function reportTitle(spreadId: string, year: number): string {
  const names: Record<string, string> = { "new-year-money": "금전운", "new-year-career": "직장운", "new-year-love": "애정운" };
  return `${year}년 ${names[spreadId] ?? "신년운세"}`;
}

/**
 * Shown to Claude for tone. A sample is left out when its card is drawn, so it is never copied; there are
 * enough of them that some always remain. The ones after the first open and close in different ways on purpose.
 */
const SAMPLES = [
  {
    cardId: "pip-pentacles-02",
    line: "2027년은 번갈아 챙기며 내 것을 만들어 가는 해",
    body: "2027년은 번갈아 챙기며 내 것을 만들어 가는 해예요. 한 가지에만 매달리기에는 신경 쓸 곳이 여럿이라, 어제와 오늘의 순서가 달라지는 날이 많아요. 그 사이에 새로 들어오는 것도 있고 지켜야 할 것도 생겨요. 전부 똑같이 잘하려 하면 금세 지치지만, 그때그때 무게를 옮기면 오래 갈 수 있어요. 이렇게 손에 익은 것들이 한 해 끝에는 나만의 재료가 돼요.",
  },
  {
    cardId: "major-19",
    line: "숨기지 않아서 환한 달",
    body: "6월에는 작은 일에도 웃음이 먼저 나와요. 말없이 지나가던 일까지 남의 눈에 띄고, 먼저 알아봐 주는 사람이 생길 수 있어요. 칭찬을 들으면 손사래부터 치기 쉽지만 이달에는 고맙다고 웃으며 받아도 돼요. 꾸미지 않은 모습 그대로가 가장 환한 달이에요.",
  },
  {
    cardId: "pip-cups-03",
    line: "여럿이라 더 즐거운 달",
    body: "반가운 얼굴이 모이는 9월이에요. 오랜만에 온 연락이 밥 한 끼 약속으로 이어질 수 있어요. 혼자 할 때는 더디던 일도 같이 하면 금세 끝나요. 좋은 소식은 아껴 두기보다 나눌 때 더 커져요. 이달에는 부르는 자리에 한 번 더 나가면 웃을 일이 늘어요.",
  },
  {
    cardId: "pip-swords-02",
    line: "알면서도 미루게 되는 달",
    body: "4월에는 답을 달라는 말 앞에서 자꾸 말끝이 작아져요. 둘 다 그럴듯해서 어느 쪽도 고르지 못하는 날이 이어질 수 있어요. 결정을 못 하는 것이 아니라 아직 보고 싶지 않은 것이 남은 때예요. 마음에 걸리는 그것부터 똑바로 보면 고르는 일은 생각보다 쉬워요.",
  },
  {
    cardId: "pip-wands-08",
    line: "일이 나보다 앞서가는 달",
    body: "11월에는 마음의 준비보다 일이 먼저 움직여요. 천천히 정하려던 것이 며칠 만에 정해지고, 잡아 둔 순서가 하루 사이에 바뀔 수 있어요. 붙잡아 세우려 할수록 힘이 들어요. 속도는 내가 정하지 못해도, 그 안에서 무엇을 먼저 챙길지는 내 손에 있어요.",
  },
  {
    cardId: "major-04",
    line: "내가 정하고 앞장서는 달",
    body: "1월은 기준을 세우고 중심을 잡는 달이에요. 미뤄 온 결정이 있다면 매듭짓기 좋은 때예요. 주변의 의견이 많아도 마지막 말은 내 몫이에요. 책임이 따르는 역할이 주어질 수 있어요. 부담스럽더라도 1월에는 뒤로 물러서기보다 맡아서 이끌 때 힘이 나요.",
  },
  {
    cardId: "major-09",
    line: "조용할수록 잘 보이는 달",
    body: "2월은 한 걸음 물러나 혼자 생각하는 달이에요. 사람들과 어울리는 일이 평소보다 피곤하게 느껴질 수 있어요. 겉으로는 멈춘 것 같아도 속으로는 생각이 깊어지는 때예요. 남의 조언보다 내 마음이 어디로 향하는지에 귀를 기울이게 돼요. 결론을 서두르지 않아도 되는 달이에요.",
  },
  {
    cardId: "pip-pentacles-01",
    line: "내민 손을 알아보는 달",
    body: "3월은 바깥에서 기회가 들어오는 달이에요. 새로운 제안이나 반가운 소식, 작은 수입의 모습으로 찾아올 수 있어요. 처음에는 작아도 실속이 있어서 가볍게 넘기기 아까워요. 2027년에는 챙길 것이 많지만, 3월에 들어온 것은 받아 둘 만해요. 오래 이어질 씨앗이 되기 쉬운 때예요.",
  },
];

/** Identifies the draw a report was written for, so a changed card never shows an old text. */
export function drawKey(spread: SpreadTemplate, placements: Record<string, string>): string {
  return spread.positions.map((p) => placements[p.id] ?? "").join(",");
}

function buildPrompt(
  session: SessionInfo,
  spread: SpreadTemplate,
  placements: Record<string, string>,
  reading: string,
): string {
  const year = targetYear(session);
  const asked = hasOwnQuestion(session);
  const names = momentNames(spread.id);
  const drawn = new Set(Object.values(placements));
  const samples = SAMPLES.filter((s) => !drawn.has(s.cardId)).slice(0, 5);
  const cards = spread.positions
    .filter((p) => placements[p.id])
    .map((p) => `- ${p.label}: ${CARDS_BY_ID[placements[p.id]]?.nameKo ?? "?"} — ${cardCoreText(placements[p.id])}`);

  return [
    `타로 상담을 마친 내담자가 간직할 ${year}년 신년운세 리포트의 글을 써 주세요. 휴대폰으로 읽습니다.`,
    `다 읽은 뒤 "내 ${year}년은 이것"이라는 한 문장과 달마다의 한마디가 기억에 남아야 합니다.`,
    ``,
    `주제: ${TOPICS[spread.id] ?? TOPICS["new-year-12"]}.`,
    `내담자의 사연: ${session.question.trim() || "(없음)"}`,
    `사연에 고민이 있으면 그 고민에 닿게 쓰되 내용을 옮겨 적지 마세요. 다른 사람이 함께 볼 수도 있는 글이니`,
    `학력, 형편, 가족 사이의 일처럼 드러나면 불편할 사정은 돌려 말하세요. 건강이나 마음 상태는 언급하지 마세요.`,
    ...(spread.id === "new-year-love" ? [``, ...loveStatusRules()] : []),
    ``,
    `카드 (자리: 카드 — 뜻 (방향)). 주인공은 모두 내담자이고, 뜻과 방향은 상담사가 정한 기준이라 벗어나면 안 됩니다:`,
    ...cards,
    ``,
    `채팅으로 이미 전한 해석입니다. 내담자는 이 글을 읽었습니다:`,
    `"""`,
    reading,
    `"""`,
    `리포트는 이 해석과 같은 이야기여야 합니다:`,
    `- 달마다 핵심, 반가운 달인지 조심스러운 달인지, 권하는 태도를 이 해석과 같게 합니다. "종합"과 "조언"에서 한`,
    `  말도 그 달에 반영합니다. 살펴보라고 한 일을 바로 움직이라고 쓰거나, 덧붙인 주의를 빠뜨리지 않습니다.`,
    `- 문장은 옮기지 말고 새로 씁니다. 다른 달 이야기나 할 일처럼 아래 규칙에 어긋나는 부분은 따르지 않습니다.`,
    `- 카드의 뜻과 어긋나는 부분이 있으면 카드의 뜻을 따릅니다.`,
    ``,
    ...(asked
      ? [
          ...yearAnswerRules(spread, placements),
          ...SAMPLE_WORDS_RULES,
          `- 채팅의 "질문에 대한 답"과 달, 방향, 방법이 똑같아야 합니다. 달 문단에서 권하는 것도 이 답과 어긋나지 않게 합니다.`,
        ]
      : [...yearStoryRules(), `앱이 카드의 방향으로 나눈 달입니다:`, ...monthsByMove(spread, placements)]),
    ``,
    `쓰는 순서:`,
    `1. 글을 쓰기 전에 13장을 함께 읽고, 이 사람의 ${year}년을 한 문장으로 정합니다. ${
      asked ? "그 문장이 내담자가 물은 것의 답이 되어야 합니다." : "총운 카드에서 시작해 열두 달이 어디로 가는지를 담습니다."
    }`,
    `   이 문장에는 두 가지가 함께 있어야 합니다: 어떤 해인지, 그리고 그렇게 지나고 나면 무엇이 남는지.`,
    `   "멈춰 서서 기다리는 해"는 앞의 것뿐이라 약합니다. "멈춰 선 동안 내 속도를 되찾는 해"처럼 씁니다. 남는 것은`,
    `   합격이나 결혼 같은 결과가 아니라 나에게 쌓이는 힘, 기준, 관계, 배움으로 말합니다.`,
    `2. "읽기"에 그 문장과, 열두 달이 그 문장 안에서 맡는 역할을 달마다 몇 마디로 적습니다. 앞에서 정해진 것이`,
    `   뒤에서 이유 없이 뒤집히지 않는지 보고, 마음이 다시 흔들리는 달이 있으면 무엇이 달라져서인지 정합니다.`,
    `   채팅 해석에 앞뒤가 어긋나는 달이 있으면 이 한 문장에 맞게 바로잡습니다.`,
    `3. 달마다 그 뜻이 하루하루의 생활에서 어떤 장면으로 나타날지 하나씩 떠올립니다. 일, 약속, 부탁, 지출,`,
    `   모임, 미뤄 둔 일, 혼자 있는 저녁처럼 누구에게나 있을 법한 장면이고, 열두 달이 서로 달라야 합니다.`,
    `4. 본문에는 어떤 때인지, 무엇이 찾아오거나 느껴지는지, 어떻게 지나면 어울리는지를 담습니다. 담는 차례와`,
    `   문장 모양은 달마다 바꿉니다.`,
    ``,
    `가장 피해야 할 것은 열두 달이 같은 틀로 찍어 낸 글처럼 읽히는 것입니다:`,
    `- "~때예요. ~기 쉬워요. ~태도가 어울려요. ~쪽이 나아요."를 달마다 되풀이하지 마세요. "~기 쉬워요"도`,
    `  열두 달을 통틀어 두 번까지만 씁니다.`,
    `- "N월은 ~때예요/달이에요"로 여는 달은 네 달까지, "~하는 N월이에요"로 여는 달도 네 달까지만 씁니다.`,
    `- 위에 적힌 뜻의 낱말을 그대로 옮기지 말고 생활의 말로 바꾸세요. "불씨를 받는다", "판이 바뀐다", "양손에`,
    `  쥔다", "저울질한다" 대신 실제로 겪는 일로 씁니다.`,
    `- 장면은 반드시 그 카드의 뜻에서 나와야 합니다. 뜻에 없는 소식, 연락, 만남을 끌어오지 마세요.`,
    ...(spread.id === "new-year-love"
      ? []
      : [
          `- 연애운이 아닙니다. 누군가의 연락을 기다리거나 마음을 고백하는 장면으로 읽지 않습니다.`,
          `- 감정이나 관계를 뜻하는 카드도 연애나 가까운 사람과의 일로만 좁히지 않습니다. 일과 배움, 협력과 이해관계,`,
          `  새로운 소식과 가능성까지 넓게 읽습니다. 사람 사이의 감정만 다루는 달은 열두 달 가운데 세 달까지만 둡니다.`,
        ]),
    `- 달은 카드 한 장의 뜻만 풀지 않고 총운의 주제 안에서 읽습니다. 그 주제에서 이 달이 어떤 대목인지를 말하세요.`,
    `  총운이 여러 일을 번갈아 챙기는 해라면, 쉬는 달은 "몸을 쉬는 달"이 아니라 "쥐고 있던 것을 잠시 내려놓는 달"입니다.`,
    `- 방향이 안쪽인 카드는 바깥에서 생기는 사건이 아니라 마음에서 일어나는 일로 씁니다.`,
    ``,
    `문장 규칙:`,
    `- 차분한 "~해요"체. 쉬운 말로 짧게 쓰고 비유는 한 편에 하나까지만 씁니다.`,
    `- 총운 5~6문장(공백 포함 200~${MAX_LENGTH.overall}자), 각 달 4~5문장(150~${MAX_LENGTH.month}자). 한 쪽에 들어가야 하니 넘기지 마세요.`,
    `- 한 방향으로 분명하게 말합니다. "그런 사람을 만나거나 스스로 그렇게 된다"처럼 두 갈래로 쓰지 않습니다.`,
    `- "~수 있어요", "~보여요", "~것 같아요"는 한 편에 모두 합쳐 한 번까지만 씁니다. 사건이나 소식을`,
    `  말하는 문장에 그 한 번을 씁니다. 나머지는 느낌이나 어울리는 태도를 말합니다.`,
    `- 결과를 약속하지 않습니다. "가장 좋은 선택이 돼요", "성과를 만들어요", "자리를 잡아요"처럼 잘될 것이라고`,
    `  못 박는 문장으로 끝맺지 않습니다.`,
    `- 할 일을 시키지 않습니다. "적어 보세요", "정리해 보세요" 같은 숙제나 자기계발 조언을 쓰지 않습니다.`,
    `- 읽는 사람을 "내담자님"이라고 부르지 않습니다. 부르지 않아도 되면 생략합니다.`,
    `- 카드 이름이나 그림, 상징, 뜻을 설명하지 않습니다. "카드"라는 말도 쓰지 않습니다.`,
    `- 질문하지 않습니다. 위로하려고 흔한 말을 덧붙이지 않습니다.`,
    `- "올해", "균형", "흐름"을 쓰지 않습니다. 해는 "${year}년"이나 "이 해"로 씁니다.`,
    `- 사연에 없는 직업, 가족, 연인, 형편, 진로를 짐작하지 않습니다. 있었는지 모르는 일을 사실처럼 쓰지 않습니다.`,
    `- 총운에서 특정한 달을 말하지 않고, 한 달의 글에서 다른 달을 말하지 않습니다. 앞 달에 무언가를 했다고`,
    `  전제하지 않습니다.`,
    `- 총운은 한 해를 관통하는 메시지입니다. 말다툼이나 답장 같은 작은 장면으로 쪼개지 말고, 그 뜻이 던지는 큰 주제를`,
    `  다룹니다. 무엇이 걸려 있는 해인지, 무엇을 얻고 무엇을 치르는지, 그래서 무엇을 택하는 해인지를 말하고 한 해를`,
    `  붙들어 줄 태도로 맺습니다. 생활의 장면은 달 본문에서만 씁니다.`,
    `- 총운은 새해문장으로 시작합니다. 열두 달은 그 문장에서 벗어나지 않되 뜻으로만 잇고, 그 문장에 쓴 낱말은`,
    `  열두 달을 통틀어 세 달까지만 씁니다. "~쪽이 이달과 맞아요", "~태도가 어울려요", "~편이`,
    `  좋아요"처럼 맞아요, 어울려요, 좋아요로 권하는 말끝은 모두 합쳐 열두 달을 통틀어 두 번까지만 씁니다. 권하는 말`,
    `  대신 그렇게 지냈을 때의 모습이나 느낌으로 문장을 맺으세요.`,
    `- 내담자가 말하지 않은 사건, 상처, 계획, 사람은 지어내지 않습니다.`,
    `- 힘든 달도 겁주지 않습니다. 어려움은 한두 문장으로 담담히 말하고, 마지막 문장은 그 달을 지나는 힘이나 그 달에`,
    `  얻는 것으로 맺습니다. "애써 온 것과 상관없이", "크게 흔들려요", "무너져요" 같은 말로 몰아가지 마세요.`,
    `  좋아질 것이라고 약속하는 대신, 무엇을 붙들면 되는지나 무엇이 보이게 되는지를 씁니다.`,
    ``,
    ...(samples.length
      ? [
          `말투와 분량의 예문입니다. 다른 카드의 글이니 문장을 가져오지 말고 결만 따르세요:`,
          ...samples.map((s) => `[${s.line}] ${s.body}`),
          ``,
        ]
      : []),
    `아래 형식으로만 답해 주세요. 구분자 줄은 그대로 쓰고 앞뒤에 다른 글자를 붙이지 마세요.`,
    `===읽기===`,
    `(새해문장과 달마다의 역할. 앱만 보는 메모이니 짧게)`,
    `===새해문장===`,
    `("${year}년은 ~한 해" 꼴의 한 문장. ${asked ? "내담자의 질문에 대한 답. " : ""}25~32자, 마침표 없이)`,
    `===총운===`,
    `(5~6문장, 한 문단. 첫 문장은 새해문장 그대로에 "예요."를 붙인 것)`,
    ...(asked
      ? [
          `("질문"으로 시작하는 세 부분은 내담자가 운세 말고 따로 물은 것이 있을 때만 씁니다. 사정만 적고 운세가 궁금하다고만`,
        `했으면 따로 물은 것이 없는 것이니 세 부분에 모두 "없음"이라고 쓰세요)`,
        `===질문한마디===`,
          `(질문에 대한 답을 한 문장으로. 누가 언제인지가 보이게, 25자 안팎, 마침표 없이. 예: "먼저 말하기 좋은 때는 5월")`,
          `===질문답===`,
          `(5~7문장, 한 문단, ${MAX_LENGTH.answer}자 이내. 달 이름을 분명히 씁니다. 여기서만 여러 달을 함께 말하고, 실제로 할 수 있는`,
          ` 말이나 행동을 하나 넣어도 됩니다)`,
          `===질문달===`,
          `(답에서 권한 가장 좋은 달과 그다음 달. "5월, 9월"처럼 최대 두 개)`,
        ]
      : []),
    `===1월한마디===`,
    `("~하는 달" 꼴의 한마디. 10~18자, 마침표 없이. 뜻을 줄인 말이 아니라 그달의 장면이 떠오르는 말로)`,
    `===1월===`,
    `(4~5문장, 한 문단. "1월"이 한 번은 나오게)`,
    `(2월부터 12월까지 같은 형식으로 이어서)`,
    `===전환달===`,
    `(한 해의 앞과 뒤를 가르는 달 하나, 많아도 둘. "9월"처럼)`,
    `(아래 세 시기에는 위의 전환달을 반드시 넣고, ${asked ? "질문답에서 이름을 말한 달도 모두 넣습니다. 질문달은 첫째나 셋째 시기에" : "본문에서 가장 중요하게 다룬 달을"} 넣습니다)`,
    ...names.flatMap((name, i) => [
      `===시기${i + 1}달===`,
      `(${name}. 해당하는 달 한두 개를 "3월, 7월"처럼. 세 시기에 같은 달을 겹쳐 넣지 않기)`,
      `===시기${i + 1}이유===`,
      `(그 달들이 왜 ${name}인지 한 문장, ${MAX_LENGTH.reason}자 이내. 그 달 본문과 같은 이야기로)`,
    ]),
    `===핵심조언===`,
    `(새해문장을 바탕으로 한 조언 한 문장, ${MAX_LENGTH.advice}자 이내)`,
    `===맺는말===`,
    `(이 해를 다 읽은 사람에게 건네는 마지막 말 1~2문장, ${MAX_LENGTH.closing}자 이내. 달을 하나씩 늘어놓거나 총운을 되풀이하지 않기. 바라는 일이 이루어진다고 약속하지 않기)`,
  ].join("\n");
}

const monthsIn = (text = "") =>
  [...new Set([...text.matchAll(/(\d{1,2})월/g)].map((m) => Number(m[1])))].filter((m) => m >= 1 && m <= 12).slice(0, 2);

function parseReport(raw: string, year: number, draw: string, asked: boolean): YearReport {
  const s: Partial<Record<string, string>> = parseSections(raw, LABELS) ?? {};
  const oneLine = (text = "") => text.split("\n")[0].replace(/[.\s]+$/, "").trim();
  return {
    year,
    draw,
    line: oneLine(s["새해문장"]),
    overall: s["총운"] ?? "",
    answer: asked && !/^없음\.?$/.test((s["질문답"] ?? "").trim())
      ? { line: oneLine(s["질문한마디"]), body: s["질문답"] ?? "", months: monthsIn(s["질문달"]) }
      : undefined,
    months: MONTHS.map((m) => ({ line: oneLine(s[`${m}월한마디`]), body: s[`${m}월`] ?? "" })),
    moments: {
      groups: [1, 2, 3].map((n) => ({
        months: monthsIn(s[`시기${n}달`]).sort((x, y) => x - y),
        reason: s[`시기${n}이유`] ?? "",
      })),
      advice: s["핵심조언"] ?? "",
      turning: monthsIn(s["전환달"]),
    },
    closing: s["맺는말"] ?? "",
  };
}

const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

function checkText(text: string): string[] {
  const found: string[] = [];
  if (!text.trim()) return ["글이 비어 있어요"];
  const banned = ["올해", "균형", "흐름", "카드"].filter((w) => text.includes(w));
  if (banned.length) found.push(`"${banned.join('", "')}"이라는 말이 있어요`);
  // A line the reader could send to someone, shown in quotation marks, may be a question.
  if (text.replace(/["“][^"”]*["”]/g, "").includes("?")) found.push("질문이 있어요");
  if (text.includes("내담자")) found.push('"내담자"라는 말이 있어요');
  if (/(이든|에서든|든지)[ ,].{0,15}든/.test(text)) found.push("양쪽을 다 말해서 답이 흐려요");
  if (count(text, /수 있어요|수 있습니다|보여요|것 같아요/g) > 1) found.push('"수 있어요", "보여요"가 여러 번 나와요');
  if (/(적어|써|정리해|만들어|세워|점검해)\s?(보세요|두세요|보시면)/.test(text)) found.push("할 일을 시키는 문장이 있어요");
  return found;
}

/** Characters that still fit on the page with room to spare (see year-report.css). */
const MAX_LENGTH = { overall: 250, month: 210, closing: 120, answer: 250, reason: 65, advice: 70 };

const HARD_WORDS = /흔들|무너|뒤바뀌|뒤집|잃어|잃을|불안|외로|상처|위기|힘들(?!다고|다는| 때)|지쳐|지치|막막|두려|무서|상관없이|소용없/g;

/** A hard month may say what is hard, but must not pile it up or leave the reader there. */
function checkFear(text: string): string[] {
  // "흔들리지 않아요" is the opposite of a threat.
  const plain = text.replace(/[가-힣]+지\s*않[가-힣]*/g, "");
  const last = plain.trim().split(/(?<=[.!])\s+/).pop() ?? "";
  return [
    ...(count(plain, HARD_WORDS) > 2 ? ["겁주는 말이 많아요"] : []),
    ...(count(last, HARD_WORDS) > 0 ? ["힘든 말로 끝나요. 그 달을 지나는 힘이나 얻는 것으로 맺어 주세요"] : []),
  ];
}

function checkLength(text: string, min: number, max: number, characters: number): string[] {
  if (!text.trim()) return [];
  const sentences = count(text, /[.!](?=\s|$)/g);
  return [
    ...(sentences < min || sentences > max ? [`${sentences}문장이에요 (${min}~${max}문장이 알맞아요)`] : []),
    ...(text.length > characters ? [`${text.length}자로 길어요 (${characters}자까지)`] : []),
  ];
}

/** Sentence endings that make the months read like one filled-in form, and how often each may appear. */
const SHARED_ENDINGS: [RegExp, string, number][] = [
  // Every way of recommending counts together: 쪽이 맞아요, 편이 좋아요, 태도가 어울려요.
  [/(?:맞아요|어울려요|좋아요)[.!]/g, "맞아요, 어울려요, 좋아요", 2],
  [/기 쉬워요/g, "~기 쉬워요", 2],
  [/쪽이 (?![^.]*(?:맞아요|어울려요|좋아요))[^.]+요\./g, "~쪽이 나아요", 2],
  [/편이 (?![^.]*(?:맞아요|어울려요|좋아요))[^.]+요\./g, "~편이 나아요", 2],
  [/[이가] 돼요\./g, "~이 돼요", 2],
  [/^[^.]*\d{1,2}월이에요\./g, "~하는 N월이에요", 4],
  [/^\d{1,2}월은 [^.]*(?:때예요|달이에요)\./g, "N월은 ~때예요", 4],
];

/** Words of the year sentence too plain to count as repetition. */
const PLAIN_WORDS = /^(20\d{2}년?|해|것|내|나|가|하|있|되|않|가장|함께|때)$/;
const PARTICLE = /(을|를|이|가|은|는|에|의|로|도|과|와)$/;
/** In how many of the twelve months a word of the year sentence may return. */
const WORD_MONTHS = 3;

/** Vowels a verb stem trades when it is conjugated: 챙기다 and 챙겨, 보다 and 봐, 나누다 and 나눠. */
const VOWEL_PAIRS: Record<number, number> = { 20: 6, 6: 20, 8: 9, 9: 8, 13: 14, 14: 13 };

/** Matches a word of the year sentence in its other forms; a one-syllable noun only with a particle. */
function wordPattern(stem: string): RegExp {
  if (stem.length === 1) return new RegExp(`${stem}(을|이|은|도|에|로|과)`);
  const code = stem.charCodeAt(1) - 0xac00;
  if (code < 0 || code > 11171) return new RegExp(stem);
  const initial = Math.floor(code / 588);
  const vowel = Math.floor((code % 588) / 28);
  const syllables = [vowel, VOWEL_PAIRS[vowel]].filter((v) => v !== undefined).map((v) => {
    const start = 0xac00 + initial * 588 + v * 28;
    return `${String.fromCharCode(start)}-${String.fromCharCode(start + 27)}`;
  });
  return new RegExp(`${stem[0]}[${syllables.join("")}]`);
}

/** Per month, the endings and year-sentence words that earlier months have already used up. */
function repeatedWording(yearLine: string, months: YearReport["months"]): string[][] {
  const words = yearLine
    .split(/\s+/)
    .map((w) => (w.length > 1 ? w.replace(PARTICLE, "") : w))
    .filter((w) => !PLAIN_WORDS.test(w));
  const endings = SHARED_ENDINGS.map(() => 0);
  const wordMonths = words.map(() => 0);
  return months.map(({ line, body }) => [
    ...SHARED_ENDINGS.flatMap(([re, name, limit], i) => {
      const here = count(body, re);
      endings[i] += here;
      return here && endings[i] > limit ? [`"${name}"가 여러 달에 되풀이돼요`] : [];
    }),
    ...words.flatMap((word, i) =>
      wordPattern(word).test(`${line} ${body}`) && ++wordMonths[i] > WORD_MONTHS
        ? [`새해의 한 문장에 쓴 "${word}"가 여러 달에 되풀이돼요`]
        : [],
    ),
  ]);
}

function checkLine(line: string, max: number): string[] {
  return [...checkText(line), ...(line.length > max ? [`한마디가 ${line.length}자로 길어요 (${max}자까지)`] : [])];
}

export interface ReportIssue {
  /** Section label, as in the answer format. */
  label: string;
  problems: string[];
}

/** Checks the counselor's writing rules that can be decided without judgment. */
const monthNumbers = (text: string) => [...text.matchAll(/(\d{1,2})월/g)].map((m) => Number(m[1]));

/** The two summary pages must point to the same months, and the year's turning point must be one of them. */
function missingMoments({ answer, moments }: YearReport): string[] {
  if (!moments) return [];
  const listed = moments.groups.flatMap((g) => g.months);
  const names = (months: number[]) => [...new Set(months)].map((m) => `${m}월`).join(", ");
  const turning = (moments.turning ?? []).filter((m) => !listed.includes(m));
  const named = answer ? [...answer.months, ...monthNumbers(`${answer.line} ${answer.body}`)] : [];
  const unlisted = named.filter((m) => !listed.includes(m) && !turning.includes(m));
  const opposed = (answer?.months ?? []).filter((m) => moments.groups[1]?.months.includes(m));
  return [
    ...(turning.length ? [`전환점인 ${names(turning)}이 빠졌어요`] : []),
    ...(unlisted.length ? [`"가장 궁금했던 것"에서 말한 ${names(unlisted)}이 빠졌어요`] : []),
    ...(opposed.length ? [`"가장 궁금했던 것"에서 좋다고 한 ${names(opposed)}이 조심할 시기에 있어요`] : []),
  ];
}

export function checkReport(report: YearReport): ReportIssue[] {
  const repeats = repeatedWording(report.line, report.months);
  const { moments } = report;
  const issues: ReportIssue[] = [
    {
      label: "새해문장",
      problems: [...checkLine(report.line, 34), ...(report.line.includes(String(report.year)) ? [] : ["연도가 없어요"])],
    },
    {
      label: "총운",
      problems: [
        ...checkText(report.overall),
        ...checkLength(report.overall, 5, 6, MAX_LENGTH.overall),
        // Reports saved before the months to remember existed were written to a different rule.
        ...(moments && !report.overall.startsWith(report.line) ? ["새해의 한 문장으로 시작하지 않아요"] : []),
        ...(/(^|[^0-9])\d{1,2}월/.test(report.overall) ? ["특정한 달을 말하고 있어요"] : []),
      ],
    },
    ...(report.answer
      ? [
          { label: "질문한마디", problems: checkLine(report.answer.line, 32) },
          {
            label: "질문답",
            problems: [
              ...checkText(report.answer.body),
              ...checkLength(report.answer.body, 4, 7, MAX_LENGTH.answer),
              ...(/\d{1,2}월/.test(report.answer.body) ? [] : ["언제가 좋은지 달이 없어요"]),
            ],
          },
        ]
      : []),
    ...report.months.flatMap(({ line, body }, i) => {
      const others = [...body.matchAll(/(\d{1,2})월/g)].some((m) => Number(m[1]) !== i + 1);
      const repeated = line && report.months.some((other, j) => j < i && other.line === line);
      return [
        { label: `${i + 1}월한마디`, problems: [...checkLine(line, 18), ...(line && line.length < 8 ? ["한마디가 짧아 밋밋해요"] : []), ...(repeated ? ["앞의 달과 한마디가 같아요"] : [])] },
        {
          label: `${i + 1}월`,
          problems: [
            ...checkText(body),
            ...checkLength(body, 4, 5, MAX_LENGTH.month),
            ...checkFear(body),
            ...repeats[i],
            ...(others || /지난달|앞 달|저번 달/.test(body) ? ["다른 달을 말하고 있어요"] : []),
          ],
        },
      ];
    }),
    ...(moments
      ? [
          ...moments.groups.flatMap(({ months, reason }, i) => [
            {
              label: `시기${i + 1}달`,
              problems: [
                ...(i === 0 ? missingMoments(report) : []),
                ...(months.length ? [] : ["달이 없어요"]),
                ...(months.some((m) => moments.groups.some((g, j) => j < i && g.months.includes(m))) ? ["앞 시기와 달이 겹쳐요"] : []),
              ],
            },
            {
              label: `시기${i + 1}이유`,
              problems: [...checkText(reason), ...checkLength(reason, 1, 1, MAX_LENGTH.reason)],
            },
          ]),
          { label: "핵심조언", problems: [...checkText(moments.advice), ...checkLength(moments.advice, 1, 1, MAX_LENGTH.advice)] },
        ]
      : []),
    { label: "맺는말", problems: [...checkText(report.closing), ...checkLength(report.closing, 1, 2, MAX_LENGTH.closing)] },
  ];
  return issues.filter((issue) => issue.problems.length > 0);
}

/** The report with one section taken from another version of it. */
function withSection(report: YearReport, label: string, from: YearReport): YearReport {
  const month = Number(label.match(/^(\d+)월/)?.[1] ?? 0);
  if (month) {
    const field = label.endsWith("한마디") ? "line" : "body";
    return { ...report, months: report.months.map((m, i) => (i === month - 1 ? { ...m, [field]: from.months[i][field] } : m)) };
  }
  if (label === "시기" && report.moments && from.moments) {
    const source = from.moments;
    const groups = report.moments.groups.map((g, i) => ({
      months: source.groups[i].months.length ? source.groups[i].months : g.months,
      reason: source.groups[i].reason || g.reason,
    }));
    return { ...report, moments: { ...report.moments, groups } };
  }
  switch (label) {
    case "새해문장":
      return { ...report, line: from.line };
    case "총운":
      return { ...report, overall: from.overall };
    case "맺는말":
      return { ...report, closing: from.closing };
    case "핵심조언":
      return { ...report, moments: report.moments && { ...report.moments, advice: from.moments?.advice ?? "" } };
    case "질문한마디":
      return { ...report, answer: report.answer && { ...report.answer, line: from.answer?.line ?? "" } };
    case "질문답":
      return { ...report, answer: report.answer && { ...report.answer, body: from.answer?.body ?? "" } };
    default:
      return report;
  }
}

/**
 * Takes the rewritten sections. One that broke a rule must now break fewer; one rewritten because the
 * story did not hold together only must not break more.
 */
function mergeRewrite(current: YearReport, rewritten: YearReport, labels: string[]): YearReport {
  // The three groups are taken together, because a month may move from one to another.
  const units = [...new Set(labels.map((label) => (/^시기\d/.test(label) ? "시기" : label)))];
  const problemsIn = (r: YearReport, unit: string) =>
    checkReport(r)
      .filter((x) => (unit === "시기" ? x.label.startsWith("시기") : x.label === unit))
      .reduce((sum, x) => sum + x.problems.length, 0);
  return units.reduce((report, label) => {
    const next = withSection(report, label, rewritten);
    const before = problemsIn(report, label);
    const after = problemsIn(next, label);
    return after < before || (before === 0 && after === 0) ? next : report;
  }, current);
}

/** Writes the report text for one draw, then has Claude read it once more and redo only what does not hold. */
export async function requestYearReport(
  session: SessionInfo,
  spread: SpreadTemplate,
  placements: Record<string, string>,
  /** What the client was already told in the chat; the report must agree with it. */
  reading: string,
  onProgress: (message: string) => void,
): Promise<YearReport> {
  const apiKey = requireApiKey();
  const year = targetYear(session);
  const draw = drawKey(spread, placements);
  const options = { maxTokens: 16000, effort: "medium", retry: true } as const;
  const messages: ChatMessage[] = [{ role: "user", content: buildPrompt(session, spread, placements, reading) }];

  onProgress("열두 달을 함께 읽고 있어요…");
  const raw = await runToCompletion(apiKey, messages, {
    ...options,
    onText: (soFar) => {
      const month = [...soFar.matchAll(/===\s*(\d+)월\s*===/g)].pop()?.[1];
      if (soFar.includes("===시기1")) return onProgress("기억해야 할 순간을 고르고 있어요…");
      onProgress(month ? `${month}월 글을 쓰고 있어요…` : "총운을 쓰고 있어요…");
    },
  });
  const asked = hasOwnQuestion(session);
  const report = parseReport(raw, year, draw, asked);
  if (!report.overall || report.months.every((m) => !m.body)) {
    throw new Error("리포트 글을 제대로 받지 못했어요. 다시 만들어 주세요.");
  }

  const issues = checkReport(report);
  onProgress("앞뒤가 맞는지 다시 읽고 있어요…");
  messages.push({ role: "assistant", content: raw });
  messages.push({
    role: "user",
    content: [
      `쓴 글을 처음부터 다시 읽고, 아래에 해당하는 부분만 처음의 모든 규칙에 맞게 고쳐 쓰세요.`,
      `- 총운의 한 문장${asked ? "(질문에 대한 답)" : ""}에서 벗어난 달`,
      `- 앞뒤 달이 어긋나는 곳. 앞에서 정해진 것을 뒤에서 이유 없이 다시 고민하거나, 같은 상황을 되풀이한 달`,
      `- 내담자가 말하지 않은 사건, 상처, 계획을 있었던 일처럼 쓴 곳`,
      `- 총운의 주제와 이어지지 않고 카드 뜻만 따로 푼 달${spread.id === "new-year-love" ? "" : ", 연애나 가까운 사람과의 일로만 좁혀 읽은 달"}`,
      `- 총운이 한 해를 관통하는 메시지가 아니라 작은 장면을 늘어놓은 경우`,
      `- 한 해의 문장에 어떤 해인지만 있고 무엇이 남는지가 없는 경우. 새해문장과 총운을 함께 고칩니다`,
      `- 힘든 달이 겁주는 말로 이어지거나 끝나는 곳. 마지막 문장을 그 달을 지나는 힘이나 얻는 것으로 바꿉니다`,
      `- 시기의 이유나 핵심조언이 그 달 본문, 총운과 다른 말을 하는 곳. 전환점이나${asked ? " 질문답에서 말한" : " 중요한"} 달이 시기에 빠진 곳.`,
      `  시기를 고칠 때는 세 시기의 달과 이유를 모두 다시 쓰세요`,
      ...(issues.length ? [`- 앱이 찾은 곳:`, ...issues.map((x) => `  · ===${x.label}===: ${x.problems.join(", ")}`)] : []),
      `고칠 부분을 같은 구분자 형식으로만 답하고, 고치지 않는 부분은 쓰지 마세요. 고칠 곳이 없으면 "없음"이라고만 쓰세요.`,
    ].join("\n"),
  });
  // The first text is already usable, so a failed second reading only leaves its flags showing.
  const second = await runToCompletion(apiKey, messages, { ...options, onText: () => {} }).catch(() => "");
  const sections = parseSections(second, LABELS) ?? {};
  const rewritten = LABELS.filter((label) => sections[label as keyof typeof sections]);
  let final = mergeRewrite(report, parseReport(second, year, draw, asked), rewritten);

  // Once more only for rules the app can still see broken.
  const left = checkReport(final);
  if (second && left.length > 0) {
    onProgress("마지막으로 다듬고 있어요…");
    messages.push({ role: "assistant", content: second });
    messages.push({
      role: "user",
      content: [
        `아직 맞지 않는 곳이 남았습니다. 이 부분만 같은 구분자 형식으로 다시 쓰세요. 시기를 고칠 때는 세 시기의 달과 이유를 모두 씁니다.`,
        ...left.map((x) => `- ===${x.label}===: ${x.problems.join(", ")}`),
      ].join("\n"),
    });
    const third = await runToCompletion(apiKey, messages, { ...options, onText: () => {} }).catch(() => "");
    const again = parseSections(third, LABELS) ?? {};
    final = mergeRewrite(final, parseReport(third, year, draw, asked), LABELS.filter((label) => again[label as keyof typeof again]));
  }
  // A page without its text is left out rather than printed empty.
  return {
    ...final,
    answer: final.answer?.body ? final.answer : undefined,
    moments: final.moments?.advice && final.moments.groups.every((g) => g.months.length && g.reason) ? final.moments : undefined,
  };
}
