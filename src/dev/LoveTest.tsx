import { useState } from "react";
import { CARDS_BY_ID } from "../data/cards";
import { CHAT_SPREADS_BY_ID } from "../data/chatSpreads";
import { LOVE_STORIES, LOVE_TEST_DRAW } from "../data/loveStories";
import { requestScriptStart } from "../lib/ai";
import { LOVE_STATUSES } from "../lib/loveStatus";
import { hasApiKey } from "../lib/settings";

const SPREAD_ID = "new-year-love";
/** Enough for the judgment, the first message, 총운 and the first few months. */
const MAX_TOKENS = 2200;

interface Result {
  status: string;
  text: string;
  /** Words that don't belong to this situation. */
  misread: string[];
}

async function read({ story, expected }: (typeof LOVE_STORIES)[number], index: number): Promise<Result> {
  const { positions } = CHAT_SPREADS_BY_ID[SPREAD_ID];
  try {
    const script = await requestScriptStart(
      {
        id: `love-${index}`,
        session: { querentName: "", question: story, date: "2026-12-27" },
        spreadId: SPREAD_ID,
        placements: Object.fromEntries(positions.map((p, i) => [p.id, LOVE_TEST_DRAW[i]])),
        createdAt: "",
      },
      MAX_TOKENS,
    );
    const text = [script.coreConclusion, script.detail].filter(Boolean).join("\n\n");
    const words = LOVE_STATUSES.find((s) => s.name === expected)?.misread;
    return {
      status: script.judgment?.match(/관계 상태\s*[:：]\s*(.+)/)?.[1].trim() ?? "",
      text,
      misread: words ? [...new Set(text.match(new RegExp(words, "g")) ?? [])] : [],
    };
  } catch (e) {
    return { status: "오류", text: e instanceof Error ? e.message : "요청하지 못했어요.", misread: [] };
  }
}

/** Opened only at `?test=love`: one draw read for six situations, to see that the reading really changes. */
export function LoveTest() {
  const [results, setResults] = useState<(Result | undefined)[]>([]);
  const [running, setRunning] = useState(false);
  const done = results.filter(Boolean).length;
  const matches = (i: number) => !!results[i]?.status.startsWith(LOVE_STORIES[i].expected);

  async function run() {
    setRunning(true);
    setResults([]);
    await Promise.all(
      LOVE_STORIES.map(async (story, i) => {
        const result = await read(story, i);
        setResults((prev) => LOVE_STORIES.map((_, k) => (k === i ? result : prev[k])));
      }),
    );
    setRunning(false);
  }

  return (
    <main className="story-test">
      <h1>연애운 상태별 시험</h1>
      <p>
        같은 카드 13장을 상태가 다른 {LOVE_STORIES.length}명의 사연으로 읽어, 해석이 상태에 맞게 달라지는지 봅니다. 앞부분만
        받아요. 설정에 저장된 API 키로 요청을 {LOVE_STORIES.length}번 보내요.
      </p>
      <p>카드: {LOVE_TEST_DRAW.map((id, i) => `${i ? `${i}월` : "총운"} ${CARDS_BY_ID[id].nameKo}`).join(", ")}</p>
      <button type="button" className="btn btn--primary" onClick={run} disabled={running || !hasApiKey()}>
        {running ? `시험 중… ${done}/${LOVE_STORIES.length}` : hasApiKey() ? "시험 시작" : "먼저 앱 설정에서 API 키를 넣어 주세요"}
      </button>
      {done > 0 && (
        <p role="status">
          <strong>
            {done}개 중 상태를 맞힌 것 {LOVE_STORIES.filter((_, i) => matches(i)).length}개
          </strong>
        </p>
      )}
      <ol>
        {LOVE_STORIES.map(({ story, expected }, i) => {
          const result = results[i];
          return (
            <li key={expected}>
              <strong>{expected}</strong>
              <p>{story}</p>
              {result && (
                <>
                  <p>
                    앱이 읽은 상태: {result.status || "답 없음"} {matches(i) ? "⭕" : "❌"}
                    {result.misread.length > 0 && ` / 상태와 안 맞을 수 있는 말: ${result.misread.join(", ")}`}
                  </p>
                  <details open>
                    <summary>해석 앞부분</summary>
                    <p className="story-test__judgment">{result.text}</p>
                  </details>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
