import { CARDS_BY_ID } from "../data/cards";
import { counselorReading } from "../data/counselorReadings";
import type { SpreadTemplate } from "../data/spreads";
import { bellineFactLines } from "./belline";
import type { BellineDraw, SessionInfo } from "./types";
import { isYearSpread, targetYear } from "./year";

/** The draw and the story as plain text, to hand to another assistant. The client's name is left out. */
export function handoffText(
  session: SessionInfo,
  spread: SpreadTemplate,
  placements: Record<string, string>,
  belline?: BellineDraw,
): string {
  const placed = spread.positions.filter((p) => placements[p.id]);
  const nameOf = (id: string) => CARDS_BY_ID[id]?.nameKo.replace(/^\d+\.\s*/, "") ?? id;
  const readings = [...new Set(placed.map((p) => placements[p.id]))].flatMap((id) => {
    const reading = counselorReading(id);
    return reading ? [`- ${nameOf(id)}: ${reading}`] : [];
  });
  return [
    `배열: ${spread.name}`,
    ...(isYearSpread(spread.id) ? [`대상 연도: ${targetYear(session)}년`] : []),
    `질문: ${session.question.trim() || "(없음)"}`,
    ``,
    `카드 (모두 정방향)`,
    ...placed.map((p) => `- ${p.label}: ${nameOf(placements[p.id])}`),
    ...(readings.length ? [``, `이 카드는 이렇게 봐요`, ...readings] : []),
    ...(bellineFactLines(belline).length ? [``, ...bellineFactLines(belline)] : []),
  ].join("\n");
}
