import { requireApiKey, runToCompletion } from "./ai";
import type { ReviewNote } from "./types";

const MAX_NOTES = 2;

const squash = (text: string) => text.replace(/\s+/g, "");

/** Reads the review, keeping only notes about sentences that really are in the message. */
export function parseReview(raw: string, message: string): ReviewNote[] {
  const notes: ReviewNote[] = [];
  const whole = squash(message);
  for (const block of raw.split(/===\s*문장\s*===/).slice(1)) {
    const [sentence, rest = ""] = block.split(/===\s*이유\s*===/);
    const [reason, fixed = ""] = rest.split(/===\s*고친문장\s*===/);
    const note = { sentence: sentence.trim(), reason: reason.trim(), fixed: fixed.trim() };
    if (note.sentence && note.reason && whole.includes(squash(note.sentence))) notes.push(note);
  }
  return notes.slice(0, MAX_NOTES);
}

/**
 * Reads a finished message once more, in the background, against the card meanings and the client's
 * own words. Returns only real problems; most messages come back with none.
 */
export async function reviewMessage(input: {
  story: string;
  /** Cards with their position and name, and how the counselor reads them where they said so. */
  cards: string;
  /** What the client said during the chat, and the facts confirmed so far. */
  known: string;
  message: string;
}): Promise<ReviewNote[]> {
  const prompt = [
    `타로 채팅 상담사가 내담자에게 보내려는 글을 한 번 더 확인해 주세요. 글솜씨가 아니라 정확한지만 봅니다.`,
    ``,
    `내담자의 사연:`,
    input.story || "(사연 없음)",
    ``,
    `카드 (자리: 카드):`,
    input.cards,
    ``,
    `상담 중 내담자가 한 말과 확인된 사실:`,
    input.known || "(없음)",
    ``,
    `확인할 글:`,
    `"""`,
    input.message,
    `"""`,
    ``,
    `아래에 분명히 해당하는 문장만 고르세요.`,
    `1. 카드를 정반대로 읽었다. 타로에서 통하는 여러 뜻 가운데 하나라면 흔한 키워드와 달라도 괜찮다.`,
    `   한 카드를 다른 자리의 이야기나 내담자가 새로 한 말과 이어 설명한 것도 괜찮다.`,
    `2. 주인공을 잘못 보았다. 상대방의 마음을 물었는데 내담자의 마음으로 읽은 경우 등.`,
    `3. 내담자가 말하지 않은 일을 이미 있었던 사실처럼 썼다. 가능성으로 말한 것은 괜찮다.`,
    `4. 글 안에서, 또는 앞에서 한 말과 서로 어긋난다.`,
    `5. 사연에 적힌 관계 상태(솔로, 썸, 연애 중, 기혼, 이별 후)와 맞지 않게 읽었다. 기혼인데 새 인연을 말한 경우 등.`,
    `6. 다른 사람이 믿을 만하거나 숨기는 것이 없다고 카드로 보증했다("수상한 신호는 아니에요" 등). 돈, 계약, 안전이 걸린`,
    `   사연에서 특히 살핀다. 마음이 있는 쪽인지 없는 쪽인지 답한 것이나 "~해 보여요"는 괜찮다.`,
    `표현이 아쉬운 정도이거나 해석의 폭 안에 있으면 고르지 마세요. 억지로 찾지 마세요.`,
    ``,
    `문제가 없으면 "없음" 한 단어만 쓰세요. 있으면 가장 중요한 것 ${MAX_NOTES}개까지 이 형식으로 쓰세요.`,
    `===문장===`,
    `(확인할 글에서 그대로 옮긴 한 문장)`,
    `===이유===`,
    `(상담사가 바로 알 수 있는 짧은 한 문장)`,
    `===고친문장===`,
    `(그 자리에 바로 바꿔 넣을 문장, 해요체)`,
  ].join("\n");

  const raw = await runToCompletion(requireApiKey(), [{ role: "user", content: prompt }], { effort: "low", maxTokens: 8000 });
  return parseReview(raw, input.message);
}
