import { CARDS_BY_ID } from "../data/cards";
import { cardCoreText } from "../data/cardCore";
import type { SpreadTemplate } from "../data/spreads";
import { parseSections, requireApiKey, runToCompletion, type ChatMessage } from "./ai";
import type { SessionInfo, YearReport } from "./types";
import { targetYear } from "./year";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const LABELS = ["새해문장", "총운", ...MONTHS.flatMap((m) => [`${m}월한마디`, `${m}월`]), "맺는말"];

const TOPICS: Record<string, string> = {
  "new-year-12": "한 해의 전반적인 운",
  "new-year-money": "돈과 살림의 운. 모든 카드를 돈과 관련지어 읽습니다",
  "new-year-career": "일과 직장의 운. 모든 카드를 일과 관련지어 읽습니다",
};

/** Text the counselor approved, shown to Claude for its tone. Left out when the same card is drawn, so it is never copied. */
const SAMPLES = [
  {
    cardId: "pip-pentacles-02",
    line: "2027년은 손은 바빠도 발걸음은 가벼운 해",
    body: "2027년은 한 가지에만 매달리기 어려운 해예요. 일과 돈, 사람과 나 자신까지 챙길 것이 나뉘고, 그때마다 순서를 바꾸게 될 수 있어요. 한쪽이 잘 풀리는 동안 다른 쪽이 더디게 느껴지기도 해요. 그래도 2027년은 하나를 버리지 않고 번갈아 챙기면 되는 해예요. 계획이 조금씩 달라지는 것도 이 해에는 자연스러워요. 모든 것을 똑같이 잘하려는 마음을 내려놓으면 한결 가볍게 지나가요.",
  },
  {
    cardId: "major-04",
    line: "내가 정하고 앞장서는 달",
    body: "1월은 기준을 세우고 중심을 잡는 달이에요. 미뤄 온 결정이 있다면 매듭짓기 좋은 때예요. 주변의 의견이 많아도 마지막 말은 내가 하는 쪽이 어울려요. 책임이 따르는 역할이 주어질 수 있어요. 부담스럽더라도 1월에는 뒤로 물러서기보다 맡아서 이끄는 편이 잘 맞아요.",
  },
  {
    cardId: "major-09",
    line: "조용할수록 잘 보이는 달",
    body: "2월은 한 걸음 물러나 혼자 생각하는 달이에요. 사람들과 어울리는 일이 평소보다 피곤하게 느껴질 수 있어요. 겉으로는 멈춘 것 같아도 속으로는 생각이 깊어지는 때예요. 남의 조언보다 내 마음이 어디로 향하는지 듣는 쪽이 어울려요. 결론을 서두르지 않아도 되는 달이에요.",
  },
  {
    cardId: "pip-pentacles-01",
    line: "내민 손을 알아보는 달",
    body: "3월은 바깥에서 기회가 들어오는 달이에요. 새로운 제안이나 반가운 소식, 작은 수입의 모습으로 찾아올 수 있어요. 처음에는 작아도 실속이 있어서 가볍게 넘기기 아까워요. 2027년에는 챙길 것이 많지만, 3월에 들어온 것은 받아 두는 편이 좋아요. 오래 이어질 씨앗이 되기 쉬운 때예요.",
  },
];

/** Identifies the draw a report was written for, so a changed card never shows an old text. */
export function drawKey(spread: SpreadTemplate, placements: Record<string, string>): string {
  return spread.positions.map((p) => placements[p.id] ?? "").join(",");
}

function buildPrompt(session: SessionInfo, spread: SpreadTemplate, placements: Record<string, string>): string {
  const year = targetYear(session);
  const drawn = new Set(Object.values(placements));
  const samples = SAMPLES.filter((s) => !drawn.has(s.cardId));
  const cards = spread.positions
    .filter((p) => placements[p.id])
    .map((p) => `- ${p.label}: ${CARDS_BY_ID[placements[p.id]]?.nameKo ?? "?"} — ${cardCoreText(placements[p.id])}`);

  return [
    `타로 상담을 마친 내담자가 간직할 ${year}년 신년운세 리포트의 글을 써 주세요. 휴대폰으로 읽습니다.`,
    `다 읽은 뒤 "내 ${year}년은 이것"이라는 한 문장과 달마다의 한마디가 기억에 남아야 합니다.`,
    ``,
    `주제: ${TOPICS[spread.id] ?? TOPICS["new-year-12"]}.`,
    `내담자의 사연: ${session.question.trim() || "(없음)"}`,
    `사연에 고민이 있으면 그 고민에 닿게 쓰되 내용을 옮겨 적지 마세요. 건강이나 마음 상태는 언급하지 마세요.`,
    ``,
    `카드 (자리: 카드 — 뜻 (방향)). 주인공은 모두 내담자이고, 뜻과 방향은 상담사가 정한 기준이라 벗어나면 안 됩니다:`,
    ...cards,
    ``,
    `쓰는 순서:`,
    `1. 총운 카드로 ${year}년을 말하는 한 문장을 정합니다.`,
    `2. 그 문장 아래에서 열두 달을 함께 놓고 봅니다. 같은 카드 뜻이라도 이 해 안에서 어떤 달인지가 드러나게 합니다.`,
    `3. 총운과 달마다의 본문은 이 차례로만 말합니다. 어떤 때인지 → 무엇이 찾아오거나 느껴지기 쉬운지 → 어떤`,
    `   태도가 어울리는지.`,
    ``,
    `문장 규칙:`,
    `- 차분한 "~해요"체. 쉬운 말로 짧게 쓰고 비유는 한 편에 하나까지만 씁니다.`,
    `- 총운 5~6문장, 각 달 4~5문장. 달마다 분량을 비슷하게 맞춥니다.`,
    `- 한 방향으로 분명하게 말합니다. "그런 사람을 만나거나 스스로 그렇게 된다"처럼 두 갈래로 쓰지 않습니다.`,
    `- "~수 있어요", "~보여요", "~것 같아요"는 한 편에 모두 합쳐 한 번까지만 씁니다. 그래도 결과를 약속하지는 않습니다.`,
    `- 할 일을 시키지 않습니다. "적어 보세요", "정리해 보세요" 같은 숙제나 자기계발 조언을 쓰지 않습니다.`,
    `- 카드 이름이나 그림, 상징, 뜻을 설명하지 않습니다. "카드"라는 말도 쓰지 않습니다.`,
    `- 질문하지 않습니다. 위로하려고 흔한 말을 덧붙이지 않습니다.`,
    `- "올해", "균형", "흐름"을 쓰지 않습니다. 해는 "${year}년"이나 "이 해"로 씁니다.`,
    `- 내담자의 직업, 가족, 연인, 형편, 진로를 짐작하지 않습니다. 있었는지 모르는 일을 사실처럼 쓰지 않습니다.`,
    `- 총운에서 특정한 달을 말하지 않고, 한 달의 글에서 다른 달을 말하지 않습니다. 앞 달에 무언가를 했다고`,
    `  전제하지 않습니다.`,
    `- 총운의 문장을 달마다 되풀이해 붙이지 않습니다. 총운과의 연결은 뜻으로만 드러냅니다.`,
    ``,
    ...(samples.length
      ? [
          `말투와 분량의 예문입니다. 다른 카드의 글이니 문장을 가져오지 말고 결만 따르세요:`,
          ...samples.map((s) => `[${s.line}] ${s.body}`),
          ``,
        ]
      : []),
    `아래 형식으로만 답해 주세요. 구분자 줄은 그대로 쓰고 앞뒤에 다른 글자를 붙이지 마세요.`,
    `===새해문장===`,
    `("${year}년은 ~한 해" 꼴의 한 문장. 25자 안팎, 마침표 없이)`,
    `===총운===`,
    `(5~6문장, 한 문단)`,
    `===1월한마디===`,
    `("~하는 달" 꼴의 한마디. 18자 이내, 마침표 없이. 열두 달이 서로 다르게)`,
    `===1월===`,
    `(4~5문장, 한 문단. "1월은"으로 시작)`,
    `(2월부터 12월까지 같은 형식으로 이어서)`,
    `===맺는말===`,
    `(열두 달의 한마디를 모아 본 뒤, 이 해를 어떤 마음으로 지나면 좋을지 1~2문장. 할 일을 시키지 않기)`,
  ].join("\n");
}

function parseReport(raw: string, year: number, draw: string): YearReport {
  const s: Partial<Record<string, string>> = parseSections(raw, LABELS) ?? {};
  const oneLine = (text = "") => text.split("\n")[0].replace(/[.\s]+$/, "").trim();
  return {
    year,
    draw,
    line: oneLine(s["새해문장"]),
    overall: s["총운"] ?? "",
    months: MONTHS.map((m) => ({ line: oneLine(s[`${m}월한마디`]), body: s[`${m}월`] ?? "" })),
    closing: s["맺는말"] ?? "",
  };
}

const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

function checkText(text: string): string[] {
  const found: string[] = [];
  if (!text.trim()) return ["글이 비어 있어요"];
  const banned = ["올해", "균형", "흐름", "카드"].filter((w) => text.includes(w));
  if (banned.length) found.push(`"${banned.join('", "')}"이라는 말이 있어요`);
  if (text.includes("?")) found.push("질문이 있어요");
  if (count(text, /수 있어요|수 있습니다|보여요|것 같아요/g) > 1) found.push('"수 있어요", "보여요"가 여러 번 나와요');
  if (/(적어|써|정리해|만들어|세워|점검해)\s?(보세요|두세요|보시면)/.test(text)) found.push("할 일을 시키는 문장이 있어요");
  return found;
}

function checkLength(text: string, min: number, max: number): string[] {
  const sentences = count(text, /[.!](?=\s|$)/g);
  return text.trim() && (sentences < min || sentences > max) ? [`${sentences}문장이에요 (${min}~${max}문장이 알맞아요)`] : [];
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
export function checkReport(report: YearReport): ReportIssue[] {
  const issues: ReportIssue[] = [
    {
      label: "새해문장",
      problems: [...checkLine(report.line, 30), ...(report.line.includes(String(report.year)) ? [] : ["연도가 없어요"])],
    },
    {
      label: "총운",
      problems: [
        ...checkText(report.overall),
        ...checkLength(report.overall, 5, 6),
        ...(/(^|[^0-9])\d{1,2}월/.test(report.overall) ? ["특정한 달을 말하고 있어요"] : []),
      ],
    },
    ...report.months.flatMap(({ line, body }, i) => {
      const others = [...body.matchAll(/(\d{1,2})월/g)].some((m) => Number(m[1]) !== i + 1);
      const repeated = line && report.months.some((other, j) => j < i && other.line === line);
      return [
        { label: `${i + 1}월한마디`, problems: [...checkLine(line, 18), ...(repeated ? ["앞의 달과 한마디가 같아요"] : [])] },
        {
          label: `${i + 1}월`,
          problems: [
            ...checkText(body),
            ...checkLength(body, 4, 5),
            ...(others || /지난달|앞 달|저번 달/.test(body) ? ["다른 달을 말하고 있어요"] : []),
          ],
        },
      ];
    }),
    { label: "맺는말", problems: [...checkText(report.closing), ...checkLength(report.closing, 1, 2)] },
  ];
  return issues.filter((issue) => issue.problems.length > 0);
}

/** Takes a rewritten section only where it breaks fewer rules than the one it replaces. */
function mergeBetter(current: YearReport, rewritten: YearReport): YearReport {
  const problemsIn = (r: YearReport, label: string) => checkReport(r).find((x) => x.label === label)?.problems.length ?? 0;
  const pick = (label: string, now: string, next: string) =>
    next && problemsIn(rewritten, label) < problemsIn(current, label) ? next : now;
  return {
    ...current,
    line: pick("새해문장", current.line, rewritten.line),
    overall: pick("총운", current.overall, rewritten.overall),
    months: current.months.map((m, i) => ({
      line: pick(`${i + 1}월한마디`, m.line, rewritten.months[i].line),
      body: pick(`${i + 1}월`, m.body, rewritten.months[i].body),
    })),
    closing: pick("맺는말", current.closing, rewritten.closing),
  };
}

/** Writes the report text for one draw, then has Claude redo only the parts that break a rule. */
export async function requestYearReport(
  session: SessionInfo,
  spread: SpreadTemplate,
  placements: Record<string, string>,
  onProgress: (message: string) => void,
): Promise<YearReport> {
  const apiKey = requireApiKey();
  const year = targetYear(session);
  const draw = drawKey(spread, placements);
  const options = { maxTokens: 16000, effort: "medium", retry: true } as const;
  const messages: ChatMessage[] = [{ role: "user", content: buildPrompt(session, spread, placements) }];

  onProgress("열두 달을 함께 읽고 있어요…");
  const raw = await runToCompletion(apiKey, messages, {
    ...options,
    onText: (soFar) => {
      const month = [...soFar.matchAll(/===\s*(\d+)월\s*===/g)].pop()?.[1];
      onProgress(month ? `${month}월 글을 쓰고 있어요…` : "총운을 쓰고 있어요…");
    },
  });
  const report = parseReport(raw, year, draw);
  if (!report.overall || report.months.every((m) => !m.body)) {
    throw new Error("리포트 글을 제대로 받지 못했어요. 다시 만들어 주세요.");
  }

  const issues = checkReport(report);
  if (issues.length === 0) return report;

  onProgress("어색한 부분을 다시 쓰고 있어요…");
  messages.push({ role: "assistant", content: raw });
  messages.push({
    role: "user",
    content: [
      `아래 부분이 규칙에 맞지 않습니다. 이 부분만 처음의 모든 규칙에 맞게 다시 쓰고, 같은 구분자 형식으로 답해 주세요.`,
      ...issues.map((x) => `- ===${x.label}===: ${x.problems.join(", ")}`),
    ].join("\n"),
  });
  // The first text is already usable, so a failed rewrite only leaves its flags showing.
  const second = await runToCompletion(apiKey, messages, { ...options, onText: () => {} }).catch(() => "");
  return second ? mergeBetter(report, parseReport(second, year, draw)) : report;
}
