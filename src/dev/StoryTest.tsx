import { useState } from "react";
import { ALL_CARDS } from "../data/cards";
import { CHAT_SPREADS_BY_ID } from "../data/chatSpreads";
import { TEST_STORIES, type TestStory } from "../data/testStories";
import { requestScriptStart } from "../lib/ai";
import { hasApiKey } from "../lib/settings";

interface Result {
  /** The whole judgment, or the error message. */
  text: string;
  answer: string;
  passed: boolean;
}

/** Fills every position with a different card. Only the subject is graded, so any cards will do. */
function sampleDraw(story: TestStory, index: number): Record<string, string> {
  const { positions } = CHAT_SPREADS_BY_ID[story.spreadId];
  return Object.fromEntries(positions.map((p, i) => [p.id, ALL_CARDS[(index * 5 + i * 7) % ALL_CARDS.length].id]));
}

async function judge(story: TestStory, index: number): Promise<Result> {
  try {
    const script = await requestScriptStart({
      id: `story-${index}`,
      session: { querentName: "", question: story.story, date: "2026-12-27" },
      spreadId: story.spreadId,
      placements: sampleDraw(story, index),
      createdAt: "",
    }, 700);
    const text = script.judgment ?? "";
    const answer = text.match(/주인공\s*[:：]\s*(.+)/)?.[1].trim() ?? "";
    return { text, answer, passed: answer.replace(/^[[("'*\s]+/, "").startsWith(story.expected) };
  } catch (e) {
    return { text: e instanceof Error ? e.message : "요청하지 못했어요.", answer: "오류", passed: false };
  }
}

/** Opened only at `?test=stories`: measures how often the app picks the right subject for a story. */
export function StoryTest() {
  const [results, setResults] = useState<(Result | undefined)[]>([]);
  const [running, setRunning] = useState(false);
  const done = results.filter(Boolean).length;
  const passed = results.filter((r) => r?.passed).length;

  async function run() {
    setRunning(true);
    setResults([]);
    for (const [i, story] of TEST_STORIES.entries()) {
      const result = await judge(story, i);
      setResults((prev) => [...prev, result]);
    }
    setRunning(false);
  }

  return (
    <main className="story-test">
      <h1>사연 판단 시험</h1>
      <p>
        지어낸 사연 {TEST_STORIES.length}개를 앱에 읽혀, 누구 이야기인지 바르게 판단하는지 봅니다. 설정에 저장된 API 키로
        요청을 {TEST_STORIES.length}번 보내요.
      </p>
      <button type="button" className="btn btn--primary" onClick={run} disabled={running || !hasApiKey()}>
        {running ? `시험 중… ${done}/${TEST_STORIES.length}` : hasApiKey() ? "시험 시작" : "먼저 앱 설정에서 API 키를 넣어 주세요"}
      </button>
      {done > 0 && (
        <p role="status">
          <strong>
            {done}개 중 {passed}개 맞음
          </strong>
        </p>
      )}
      <ol>
        {TEST_STORIES.map((story, i) => {
          const result = results[i];
          return (
            <li key={story.story}>
              <strong>{story.topic}</strong>
              <p>{story.story}</p>
              <p>
                정답: {story.expected}
                {result && ` / 앱의 판단: ${result.answer || "답 없음"} ${result.passed ? "⭕" : "❌"}`}
              </p>
              {result && (
                <details>
                  <summary>판단 전체 보기</summary>
                  <p className="story-test__judgment">{result.text}</p>
                </details>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
