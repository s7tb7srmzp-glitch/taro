import { CHAT_SPREADS_BY_ID } from "../data/chatSpreads";
import { bellineAnswer } from "./belline";
import type { ExtraCardFlow, ExtraFlowStatus } from "./types";

/** Cards still needed before the flow can be read (required positions for a new spread). */
export function flowMissingSlots(flow: ExtraCardFlow): number {
  if (flow.kind === "spread") {
    const spread = flow.spreadId ? CHAT_SPREADS_BY_ID[flow.spreadId] : undefined;
    if (!spread) return 1;
    const placements = flow.placements ?? {};
    return spread.positions.filter((p) => !p.optional && !placements[p.id]).length;
  }
  if (flow.kind === "belline") return bellineAnswer(flow.belline) ? 0 : 1;
  const picked = flow.kind === "color" ? (flow.colorIds?.length ?? 0) : flow.cardIds.length;
  return Math.max(0, flow.count - picked);
}

export function flowHasCards(flow: ExtraCardFlow): boolean {
  if (flow.kind === "spread") return Object.keys(flow.placements ?? {}).length > 0;
  if (flow.kind === "belline") return !!flow.belline?.cards.length;
  return flow.kind === "color" ? (flow.colorIds?.length ?? 0) > 0 : flow.cardIds.length > 0;
}

/** The resting status after an edit: an untouched proposal stays proposed, otherwise selected once complete. */
export function settledStatus(flow: ExtraCardFlow): ExtraFlowStatus {
  if (flow.status === "proposed" && !flowHasCards(flow)) return "proposed";
  if (!flow.kind) return flow.status === "proposed" ? "proposed" : "accepted";
  return flowMissingSlots(flow) === 0 ? "selected" : "accepted";
}
