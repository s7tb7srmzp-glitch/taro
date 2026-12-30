export interface SessionInfo {
  querentName: string;
  question: string;
  /** ISO date string (yyyy-mm-dd) */
  date: string;
}

export interface FollowUp {
  question: string;
  answer: string;
}

export interface Reading {
  id: string;
  session: SessionInfo;
  spreadId: string;
  /** positionId -> cardId */
  placements: Record<string, string>;
  interpretation?: string;
  /** Follow-up Q&A asked about the interpretation, in order. */
  followUps?: FollowUp[];
  /** Free-text note the user writes themselves, separate from the AI interpretation. */
  userComment?: string;
  createdAt: string;
}

/** A sentence the background check thinks the counselor should look at before sending. */
export interface ReviewNote {
  sentence: string;
  reason: string;
  fixed: string;
}

/** The structured phone-consultation script generated for a counselor mid-call. */
export interface CallScript {
  /** ~15 seconds: the one or two sentences the counselor leads with. */
  coreConclusion: string;
  /** ~1 minute: fuller explanation weaving position weight and card relationships. */
  detail: string;
  /** Question(s) to ask the client back. */
  questionToAsk: string;
  /** Closing remarks. */
  closing: string;
  /** Why it was interpreted this way — study notes, not meant to be read aloud. */
  rationale: string;
  /** What the counselor should do next. Absent on scripts saved before this existed. */
  guide?: CallGuide;
  /** Structured study notes. Absent on scripts saved before this existed (use `rationale`). */
  notes?: CallNotes;
  /** How the story was read before writing: whose cards these are, what is asked, what is known. */
  judgment?: string;
  /** Older consultations kept the full reading apart from the messages; now the messages are the reading. */
  reading?: string;
  /** Set only when the background check found something. */
  review?: ReviewNote[];
}

/** "확인 질문" | "심화 질문" | "상담 마무리" */
export type CallGuideKind = "confirm" | "deepen" | "close";

export interface CallGuide {
  kind: CallGuideKind;
  text: string;
}

export interface CallNotes {
  keywords: string;
  positions: string;
  relations: string;
  basis: string;
  cautions: string;
}

/** AI's recommendation for the counselor; the counselor decides. */
export type CallNext = "continue" | "extra-card" | "close";

/** A follow-up reading either supplements the existing reading with 1~2 cards or lays out a new spread. */
export type FollowReadingKind = "supplement" | "spread" | "color" | "belline";

export type BellineAnswer = "O" | "X";

/** Cards drawn from the Horoscope Belline deck for one yes-or-no question. */
export interface BellineDraw {
  cards: number[];
  /** Set only when the counselor picked the answer; otherwise it follows from the cards. */
  chosen?: BellineAnswer;
  question?: string;
}

export interface ExtraCardSuggestion {
  purpose: string;
  question: string;
  count: string;
  spread: string;
  /** Parsed card count (1~2); absent on suggestions saved before this existed. */
  countNum?: number;
  /** AI's recommended type; the counselor can always pick the other one. */
  kind?: FollowReadingKind;
  /** Registered spread matched from `spread`, when a new spread was recommended. */
  spreadId?: string;
}

/**
 * Where an extra-card draw currently stands. No flow (undefined) means normal consultation.
 * proposed → accepted → selecting → selected → interpreting → (back to normal)
 */
export type ExtraFlowStatus = "proposed" | "accepted" | "selecting" | "selected" | "interpreting";

export interface ExtraCardFlow {
  id: string;
  status: ExtraFlowStatus;
  source: "ai" | "manual";
  /** Undefined until the counselor picks a type (a manual start asks first). */
  kind?: FollowReadingKind;
  /** What the AI recommended, shown as a hint only. */
  suggestedKind?: FollowReadingKind;
  /** The question the extra cards answer. Fixed once accepted unless the counselor edits it. */
  question: string;
  purpose: string;
  count: number;
  spread: string;
  /** Supplement cards picked so far, in order. Kept across cancel, API errors and reloads. */
  cardIds: string[];
  /** Color-tarot mode: the colors drawn (see data/colorTarot). */
  colorIds?: string[];
  belline?: BellineDraw;
  /** New-spread mode: the chosen registered spread and its positionId -> cardId. */
  spreadId?: string;
  positionNames?: string[];
  placements?: Record<string, string>;
  /** New-spread mode: the position whose card is being picked. */
  activeSlotId?: string;
  /** How the client's acceptance was registered. */
  acceptedBy?: "button" | "remark";
  error?: string;
}

/** History of every extra-card proposal and what became of it. */
export interface ExtraCardLogEntry {
  id: string;
  question: string;
  purpose?: string;
  source: "ai" | "manual";
  outcome: "drawn" | "declined" | "dismissed";
  acceptedBy?: "button" | "remark";
  kind?: FollowReadingKind;
  spreadId?: string;
  readingId?: string;
  cardIds?: string[];
  at: string;
}

/** The structured part of an extra-card reading. */
export interface ExtraCardReading {
  question: string;
  cardIds: string[];
  cards: string;
  relation: string;
  directAnswer: string;
}

/** What a follow-up reading produced, ready to be read aloud. */
export interface FollowReadingResult {
  /** Core conclusion answering the follow-up question. */
  conclusion: string;
  /** Card-by-card reading (by position for a new spread). */
  cards: string;
  /** How it connects to the initial reading and the conversation so far. */
  relation: string;
  /** Short script the counselor can say right away. */
  script: string;
  nextQuestion?: string;
}

/** One follow-up reading inside a call. The initial reading is the session's own spread + script. */
export interface CallFollowReading {
  id: string;
  /** 1-based order among follow-up readings. */
  order: number;
  kind: FollowReadingKind;
  question: string;
  purpose?: string;
  /** New spread: registered spread id and its positionId -> cardId. */
  spreadId?: string;
  positionNames?: string[];
  placements?: Record<string, string>;
  /** Supplement: cards drawn, in order. */
  cardIds?: string[];
  /** Color tarot: colors drawn, in order. */
  colorIds?: string[];
  belline?: BellineDraw;
  result: FollowReadingResult;
  createdAt: string;
}

/** The 20~30 second wrap-up generated when the counselor ends the call. */
export interface CallClosing {
  /** Opening line. Older saves hold a summary of the question here. */
  questionSummary: string;
  flow: string;
  confirmed: string;
  /** A word of care. Older saves hold practical points to consider here. */
  considerations: string;
  closingLine: string;
  /** The one memorable line. Absent on wrap-ups saved before this existed. */
  punchline?: string;
  /** A gentle request for a review, sent as its own message. */
  review?: string;
  createdAt: string;
}

/** A card drawn mid-call outside the original spread, linked back to the existing reading. */
export interface CallExtraCard {
  id: string;
  cardId: string;
  /** Why the counselor drew it (e.g. "다음 달은 어떨까요?"). */
  label: string;
  /** AI's short note connecting this card to the existing script. */
  note?: string;
}

/** One live exchange in a call: the client's remark (or an extra card draw) and the reply to read aloud. */
export interface CallReaction extends FollowUp {
  /** Short study note on why the reply was given — not read aloud. */
  rationale?: string;
  /** Present when the reply corrects an earlier interpretation in light of new facts. */
  revision?: string;
  /** Kept for the record only: no reply was written, so `answer` is empty. */
  recordOnly?: boolean;
  kind?: "reaction" | "extra-card";
  /** Quick reaction buttons the counselor tapped (e.g. "해석 불일치"). */
  tags?: string[];
  /** Questions the counselor asked in their own words just before this remark. */
  myQuestions?: string[];
  /** What the counselor typed about the client's remark, without the tags. */
  remark?: string;
  /** At most one follow-up question; absent when no question is needed. */
  nextQuestion?: string;
  nextQuestionKind?: CallGuideKind;
  next?: CallNext;
  extraCardSuggestion?: ExtraCardSuggestion;
  /** Set when an AI card proposal was not shown because it repeated an earlier one. */
  proposalSuppressed?: string;
  extraReading?: ExtraCardReading;
  /** Set on the turn produced by a follow-up reading (see CallSession.followReadings). */
  readingId?: string;
  /** Set only when the background check found something. */
  review?: ReviewNote[];
}

/** A question the counselor asked about the reading, and the private answer. */
export interface CounselorNote {
  question: string;
  answer: string;
  /** Something worth sending to the client, when there is any. */
  message?: string;
}

/** The text of a year report, written apart from the chat messages and editable by the counselor. */
export interface YearReport {
  year: number;
  /** The draw this text was written for (see drawKey). */
  draw: string;
  /** Cover title, who the report is addressed to, and the greeting before the reading; absent until edited. */
  title?: string;
  to?: string;
  letter?: string;
  /** The year in one sentence. */
  line: string;
  overall: string;
  /** The direct answer to the client's own question, with the best months for it (at most two). */
  answer?: { line: string; body: string; months: number[] };
  /** January to December. */
  months: { line: string; body: string }[];
  /** The months to remember, grouped in three (see momentNames), and one line of advice for the year. */
  moments?: {
    groups: { months: number[]; reason: string }[];
    advice: string;
    /** Months where the year turns; they must appear in one of the groups. */
    turning?: number[];
  };
  closing: string;
}

export interface CallSession {
  id: string;
  session: SessionInfo;
  spreadId: string;
  /** Three-card spread: the positions as named for this story, in order. */
  positionNames?: string[];
  /** Belline cards read together with the first spread. */
  belline?: BellineDraw;
  /** positionId -> cardId */
  placements: Record<string, string>;
  script?: CallScript;
  /** Client reactions/questions asked live and the short replies given, in order. */
  reactions?: CallReaction[];
  extraCards?: CallExtraCard[];
  /** Facts the client confirmed during the call, carried into every later reply. */
  facts?: string[];
  closing?: CallClosing;
  extraFlow?: ExtraCardFlow;
  extraCardLog?: ExtraCardLogEntry[];
  /** Follow-up readings in the order they were made; never overwrites the initial reading. */
  followReadings?: CallFollowReading[];
  yearReport?: YearReport;
  counselorNotes?: CounselorNote[];
  /** The counselor's own questions still waiting for the client's answer. */
  myQuestions?: string[];
  createdAt: string;
}

export interface CallReply {
  /** What the counselor says now (2~3 sentences). */
  answer: string;
  /** Counselor memo: related cards, links to the reading, what to revise or hold back, info limits. */
  rationale: string;
  revision: string;
  newFacts: string[];
  nextQuestion: string;
  nextQuestionKind?: CallGuideKind;
  next: CallNext;
  extraCardSuggestion?: ExtraCardSuggestion;
  /** True when the AI proposed drawing more cards (structured field, with a text fallback). */
  cardProposed: boolean;
  extraReading?: Omit<ExtraCardReading, "question" | "cardIds">;
}
