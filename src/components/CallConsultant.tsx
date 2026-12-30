import { useEffect, useMemo, useRef, useState } from "react";
import { ChatSetup } from "./ChatSetup";
import { SpreadBoard } from "./SpreadBoard";
import { CardPickerPanel } from "./CardPickerPanel";
import { CallScriptPanel } from "./CallScriptPanel";
import { CallFollowFlow } from "./CallFollowFlow";
import { CallReadingNav, CallFollowReadingView } from "./CallReadings";
import { CallCardStrip } from "./CallCardStrip";
import { CallInterpretation } from "./CallInterpretation";
import { CallGuide } from "./CallGuide";
import { ReportView } from "./ReportView";
import { StreamPreview } from "./StreamPreview";
import { CallComposer } from "./CallComposer";
import { CallFollowUp } from "./CallFollowUp";
import { CallClosingPanel } from "./CallClosingPanel";
import { SettingsPanel } from "./SettingsPanel";
import { CHAT_SPREADS_BY_ID, chatSpread } from "../data/chatSpreads";
import type {
  BellineDraw,
  CallClosing,
  CallExtraCard,
  CallFollowReading,
  CallReaction,
  CallReply,
  CallScript,
  CallSession,
  ExtraCardFlow,
  ExtraCardLogEntry,
  SessionInfo,
  CounselorNote,
  YearReport,
} from "../lib/types";
import {
  listCallSessions,
  saveCallSession,
  deleteCallSession,
  exportCallSessionsJson,
  importCallSessionsJson,
  saveCallDraft,
  loadCallDraft,
  clearCallDraft,
} from "../lib/callStorage";
import { requestCallScript, requestCallFollowUp, requestFollowReading, requestCallClosing, requestCounselorAnswer, counselorNoteLines, describeSessionCards } from "../lib/ai";
import type { CallTurnInput } from "../lib/ai";
import { classifyProposalAnswer, findRepeatedQuestion } from "../lib/callText";
import { flowMissingSlots, settledStatus } from "../lib/followReading";
import { reviewMessage } from "../lib/accuracy";
import { AskAssistant } from "./AskAssistant";
import { CopyButton } from "./ChatMessages";
import { BellinePicker } from "./BellinePicker";
import { bellineAnswer, bellineCardNames, bellineUndecided } from "../lib/belline";
import { handoffText } from "../lib/handoff";
import { MyQuestion } from "./MyQuestion";
import { isYearSpread } from "../lib/year";
import { drawKey, requestYearReport } from "../lib/yearReport";
import { hasApiKey } from "../lib/settings";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function newId(prefix: string): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function mergeFacts(existing: string[], incoming: string[]): string[] {
  const seen = new Set(existing);
  return [...existing, ...incoming.filter((f) => !seen.has(f))];
}

/** A flow restored from storage can't still be mid-pick or mid-request; resume it one step back. */
function resumeFlow(saved: ExtraCardFlow | undefined): ExtraCardFlow | null {
  if (!saved) return null;
  // Flows saved before follow-up readings existed were always supplement cards.
  const flow: ExtraCardFlow = {
    ...saved,
    kind: saved.kind ?? (saved.source === "ai" || saved.cardIds.length ? "supplement" : undefined),
    activeSlotId: undefined,
  };
  if (flow.status === "selecting") return { ...flow, status: settledStatus({ ...flow, status: "accepted" }) };
  if (flow.status === "interpreting") {
    return { ...flow, status: "selected", error: "해석이 끝나기 전에 화면이 닫혔어요. 다시 해석해주세요." };
  }
  return flow;
}

function logEntry(flow: ExtraCardFlow, outcome: ExtraCardLogEntry["outcome"], readingId?: string): ExtraCardLogEntry {
  return {
    id: flow.id,
    question: flow.question.trim(),
    purpose: flow.purpose || undefined,
    source: flow.source,
    outcome,
    cardIds: outcome === "drawn" && flow.kind !== "spread" ? flow.cardIds : undefined,
    acceptedBy: flow.acceptedBy,
    kind: flow.kind,
    spreadId: flow.kind === "spread" ? flow.spreadId : undefined,
    readingId,
    at: new Date().toISOString(),
  };
}

/** The proposal log and pending flow a reply should be judged against. */
interface ExtraContext {
  log: ExtraCardLogEntry[];
  flow: ExtraCardFlow | null;
}

const REPORT_MIN_CARDS = 8;

type CallStep = "setup" | "live";

interface CallConsultantProps {
  onExit: () => void;
}

export function CallConsultant({ onExit }: CallConsultantProps) {
  const [step, setStep] = useState<CallStep>("setup");
  const [sessions, setSessions] = useState<CallSession[]>(() => listCallSessions());

  const [callId, setCallId] = useState<string>(() => newId("call"));
  const [session, setSession] = useState<SessionInfo>({
    querentName: "",
    question: "",
    date: todayIso(),
  });
  const [spreadId, setSpreadId] = useState<string | null>(null);
  const [positionNames, setPositionNames] = useState<string[] | undefined>(undefined);
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [belline, setBelline] = useState<BellineDraw | undefined>(undefined);
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null);

  const [script, setScript] = useState<CallScript | null>(null);
  const [reactions, setReactions] = useState<CallReaction[]>([]);
  const [extraCards, setExtraCards] = useState<CallExtraCard[]>([]);
  const [facts, setFacts] = useState<string[]>([]);
  const [closing, setClosing] = useState<CallClosing | null>(null);
  const [closingLoading, setClosingLoading] = useState(false);
  const [closingError, setClosingError] = useState<string | null>(null);
  const [extraFlow, setExtraFlow] = useState<ExtraCardFlow | null>(null);
  const [extraLog, setExtraLog] = useState<ExtraCardLogEntry[]>([]);
  const [followReadings, setFollowReadings] = useState<CallFollowReading[]>([]);
  /** Which reading the top of the screen shows; null = the initial reading. */
  const [viewReadingId, setViewReadingId] = useState<string | null>(null);
  /** Mirrors `extraFlow` synchronously so rapid taps never act on a stale flow. */
  const extraFlowRef = useRef<ExtraCardFlow | null>(null);
  const extraBusyRef = useRef(false);
  const extraFlowElRef = useRef<HTMLDivElement>(null);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const followUpRef = useRef<HTMLElement>(null);
  /** Set when a new reply is recorded; the scroll waits until it is on screen. */
  const scrollToReplyRef = useRef(false);
  const closingRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** The reply being written for the initial or a follow-up reading. */
  const [preview, setPreview] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [myQuestions, setMyQuestions] = useState<string[]>([]);
  const [counselorNotes, setCounselorNotes] = useState<CounselorNote[]>([]);
  const [yearReport, setYearReport] = useState<YearReport | null>(null);
  const [reportProgress, setReportProgress] = useState<string | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  /** The consultation on screen, for work that finishes after the counselor may have moved on. */
  const currentCallRef = useRef(callId);
  currentCallRef.current = callId;
  const [saved, setSaved] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyPresent, setApiKeyPresent] = useState(() => hasApiKey());

  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [backupStatusIsError, setBackupStatusIsError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const spread = useMemo(() => chatSpread(spreadId, positionNames) ?? null, [spreadId, positionNames]);
  const usedCardIds = useMemo(
    () => new Set([...Object.values(placements), ...extraCards.map((x) => x.cardId)]),
    [placements, extraCards],
  );
  const canStart = session.question.trim().length > 0 && !!spreadId;
  /** The PDF report is offered for spreads with enough cards to be worth keeping. */
  // A year report has one page per card, so it needs all of them.
  const canReport =
    !!spread &&
    (isYearSpread(spread.id)
      ? spread.positions.every((p) => placements[p.id])
      : Object.keys(placements).length >= REPORT_MIN_CARDS);
  const viewedReading = viewReadingId ? followReadings.find((r) => r.id === viewReadingId) : undefined;

  const allSlotsFilled = useMemo(() => {
    if (!spread) return false;
    return spread.positions.every((p) => p.optional || placements[p.id]);
  }, [spread, placements]);

  const canGenerate = allSlotsFilled && apiKeyPresent && !bellineUndecided(belline);
  const generateHint = !allSlotsFilled
    ? "모든 칸에 카드를 배치하면 채팅 답변을 만들 수 있어요."
    : !apiKeyPresent
      ? "설정에서 Anthropic API 키를 먼저 등록해주세요."
      : bellineUndecided(belline)
        ? "벨린 카드가 O인지 X인지 골라주세요."
        : undefined;

  // Restore a call interrupted by a page refresh (kept in sessionStorage only).
  useEffect(() => {
    const draft = loadCallDraft();
    if (draft) loadCall(draft.call, draft.saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (step !== "live" || !spreadId) return;
    saveCallDraft({ call: buildSession(), saved });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, callId, session, spreadId, positionNames, placements, belline, script, reactions, extraCards, facts, closing, extraFlow, extraLog, followReadings, yearReport, counselorNotes, myQuestions, saved]);

  useEffect(() => {
    if (!scrollToReplyRef.current) return;
    scrollToReplyRef.current = false;
    // Two frames: the long explanation at the top folds after the first reply and shifts the page.
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        followUpRef.current?.querySelector(".call-followup__input")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      ),
    );
  }, [reactions]);

  useEffect(() => {
    if (!confirmRegen) return;
    const timer = setTimeout(() => setConfirmRegen(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmRegen]);

  useEffect(() => {
    if (!confirmLeave) return;
    const timer = setTimeout(() => setConfirmLeave(false), 4000);
    return () => clearTimeout(timer);
  }, [confirmLeave]);

  function handleCloseSettings() {
    setShowSettings(false);
    setApiKeyPresent(hasApiKey());
  }

  function refreshSessions() {
    setSessions(listCallSessions());
  }

  function commitFlow(flow: ExtraCardFlow | null) {
    extraFlowRef.current = flow;
    setExtraFlow(flow);
  }

  function resetExtra(flow: ExtraCardFlow | null = null, log: ExtraCardLogEntry[] = [], readings: CallFollowReading[] = []) {
    commitFlow(flow);
    setExtraLog(log);
    setFollowReadings(readings);
    setViewReadingId(null);
    extraBusyRef.current = false;
  }

  function resetForNewCall() {
    clearCallDraft();
    resetExtra();
    setCallId(newId("call"));
    setSession({ querentName: "", question: "", date: todayIso() });
    setSpreadId(null);
    setPositionNames(undefined);
    setPlacements({});
    setBelline(undefined);
    setScript(null);
    setReactions([]);
    setExtraCards([]);
    setFacts([]);
    setCounselorNotes([]);
    setMyQuestions([]);
    setYearReport(null);
    setReportError(null);
    setClosing(null);
    setClosingError(null);
    setError(null);
    setSaved(false);
    setConfirmLeave(false);
    setStep("setup");
  }

  /** Leaving drops anything unsaved, so an unsaved call in progress needs a second tap. */
  function handleLeaveClick() {
    const hasUnsaved = !saved && (!!script || Object.keys(placements).length > 0);
    if (!hasUnsaved || confirmLeave) resetForNewCall();
    else setConfirmLeave(true);
  }

  function loadCall(s: CallSession, isSaved: boolean) {
    setCallId(s.id);
    setSession(s.session);
    setSpreadId(s.spreadId);
    setPositionNames(s.positionNames);
    setPlacements(s.placements);
    setBelline(s.belline);
    setScript(s.script ?? null);
    setReactions(s.reactions ?? []);
    setExtraCards(s.extraCards ?? []);
    setFacts(s.facts ?? []);
    setClosing(s.closing ?? null);
    setYearReport(s.yearReport ?? null);
    setCounselorNotes(s.counselorNotes ?? []);
    setMyQuestions(s.myQuestions ?? []);
    setClosingError(null);
    resetExtra(resumeFlow(s.extraFlow), s.extraCardLog ?? [], s.followReadings ?? []);
    setError(null);
    setSaved(isSaved);
    setStep("live");
  }

  function openSession(s: CallSession) {
    loadCall(s, true);
  }

  function handleDeleteSession(id: string) {
    deleteCallSession(id);
    refreshSessions();
  }

  function handleStart() {
    if (!canStart) return;
    setPlacements({});
    setBelline(undefined);
    setScript(null);
    setReactions([]);
    setExtraCards([]);
    setFacts([]);
    setCounselorNotes([]);
    setMyQuestions([]);
    setYearReport(null);
    setReportError(null);
    setClosing(null);
    setClosingError(null);
    resetExtra();
    setSaved(false);
    setStep("live");
  }

  function handleSlotClick(positionId: string) {
    setActiveSlotId(positionId);
  }

  function handlePick(cardId: string) {
    if (!activeSlotId) return;
    setPlacements((prev) => ({ ...prev, [activeSlotId]: cardId }));
    setSaved(false);
    setActiveSlotId(null);
  }

  function handleClearSlot() {
    if (!activeSlotId) return;
    setPlacements((prev) => {
      const next = { ...prev };
      delete next[activeSlotId];
      return next;
    });
    setSaved(false);
    setActiveSlotId(null);
  }

  function buildSession(): CallSession {
    return {
      id: callId,
      session,
      spreadId: spreadId!,
      positionNames,
      placements,
      belline: belline?.cards.length ? belline : undefined,
      script: script ?? undefined,
      reactions,
      extraCards,
      facts,
      closing: closing ?? undefined,
      extraFlow: extraFlow ?? undefined,
      extraCardLog: extraLog,
      followReadings,
      yearReport: yearReport ?? undefined,
      counselorNotes: counselorNotes.length ? counselorNotes : undefined,
      myQuestions: myQuestions.length ? myQuestions : undefined,
      createdAt: new Date().toISOString(),
    };
  }

  /** The year spreads get their own report text; it is written once per draw and then kept. */
  async function handleOpenReport(rewrite = false) {
    if (!spread || reportProgress) return;
    const current = yearReport?.draw === drawKey(spread, placements);
    if (!isYearSpread(spread.id) || (current && !rewrite)) {
      setShowReport(true);
      return;
    }
    setShowReport(false);
    setReportError(null);
    setReportProgress("리포트 글을 준비하고 있어요…");
    try {
      const reading = [script?.coreConclusion, script?.detail, ...reactions.map((r) => r.revision), ...counselorNoteLines(buildSession())];
      const written = await requestYearReport(
        session,
        spread,
        placements,
        reading.filter(Boolean).join("\n\n"),
        setReportProgress,
      );
      if (currentCallRef.current !== callId) return;
      // The cover and the greeting are the counselor's own words; a rewrite keeps them.
      setYearReport({ ...written, title: yearReport?.title, to: yearReport?.to, letter: yearReport?.letter });
      setSaved(false);
      setShowReport(true);
    } catch (e) {
      if (currentCallRef.current === callId) setReportError(e instanceof Error ? e.message : "리포트 글을 만들지 못했어요.");
    } finally {
      setReportProgress(null);
    }
  }

  async function handleGenerateScript() {
    setConfirmRegen(false);
    setLoading(true);
    setPreview("");
    setError(null);
    try {
      const result = await requestCallScript(buildSession(), setPreview);
      setScript(result);
      // The report follows the chat reading, so a new reading needs a new report.
      setYearReport(null);
      setMyQuestions([]);
      const checked = [result.coreConclusion, result.detail].filter(Boolean).join("\n\n");
      void findProblems({ ...buildSession(), reactions: [], followReadings: [], facts: [] }, checked).then((review) => {
        if (review.length) setScript((now) => (now === result ? { ...now, review } : now));
      });
      setReactions([]);
      setExtraCards([]);
      setClosing(null);
      setClosingError(null);
      resetExtra();
      setSaved(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "답변 생성 중 오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }

  function handleRegenerateClick() {
    if (reactions.length === 0 || confirmRegen) {
      handleGenerateScript();
    } else {
      setConfirmRegen(true);
    }
  }

  function scrollTo(el: HTMLElement | null) {
    requestAnimationFrame(() => el?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  /**
   * Turns an AI proposal into a pending follow-up flow, unless it repeats a question already read or
   * declined, a reading is already underway, or it comes right after a follow-up reading with nothing new.
   */
  function proposalFromReply(reply: CallReply, ctx: ExtraContext): { flow: ExtraCardFlow | null; suppressed?: string } {
    const suggestion = reply.cardProposed ? reply.extraCardSuggestion : undefined;
    if (!suggestion) return { flow: ctx.flow };
    if (ctx.flow && ctx.flow.status !== "proposed") return { flow: ctx.flow, suppressed: "이미 진행 중인 후속 리딩이 있어요." };
    const repeated = findRepeatedQuestion(suggestion.question, ctx.log.map((e) => e.question));
    if (repeated) return { flow: ctx.flow, suppressed: `이미 다룬 질문이에요 ("${repeated}").` };
    const last = reactions.findLast((r) => !r.recordOnly);
    if ((last?.extraReading || last?.readingId) && !suggestion.question.trim()) {
      return { flow: ctx.flow, suppressed: "방금 후속 리딩을 해석했어요." };
    }
    const kind = suggestion.kind ?? "supplement";
    return {
      flow: {
        id: newId("proposal"),
        status: "proposed",
        source: "ai",
        kind,
        suggestedKind: kind,
        question: suggestion.question,
        purpose: suggestion.purpose,
        count: Math.min(2, suggestion.countNum ?? 1),
        spread: suggestion.spread,
        cardIds: [],
        spreadId: suggestion.spreadId,
        placements: {},
      },
    };
  }

  /** Reads a finished message once more in the background; a failed check simply shows nothing. */
  async function findProblems(about: CallSession, message: string) {
    const said = (about.reactions ?? [])
      .filter((r) => r.remark)
      .map((r) => (r.myQuestions?.length ? `(상담사 질문: ${r.myQuestions.join(" / ")}) ${r.remark}` : r.remark));
    return reviewMessage({
      story: about.session.question,
      cards: describeSessionCards(about),
      known: [...(about.facts ?? []), ...said].map((x) => `- ${x}`).join("\n"),
      message,
    }).catch(() => []);
  }

  function recordReply(turn: Omit<CallReaction, "answer">, reply: CallReply, ctx: ExtraContext, reading?: CallFollowReading) {
    const { flow, suppressed } = proposalFromReply(reply, ctx);
    const added: CallReaction = {
        ...turn,
        answer: reply.answer,
        rationale: reply.rationale || undefined,
        revision: reply.revision || undefined,
        nextQuestion: reply.nextQuestion || undefined,
        nextQuestionKind: reply.nextQuestionKind,
        next: suppressed && reply.next === "extra-card" ? "continue" : reply.next,
        extraCardSuggestion: reply.cardProposed ? reply.extraCardSuggestion : undefined,
        proposalSuppressed: suppressed,
    };
    setReactions((prev) => [...prev, added]);
    const about = buildSession();
    const message = [reading?.result.conclusion, reading?.result.cards, reply.answer].filter(Boolean).join("\n\n");
    void findProblems(
      {
        ...about,
        reactions: [...reactions, added],
        facts: mergeFacts(facts, reply.newFacts),
        followReadings: reading ? [...followReadings, reading] : followReadings,
      },
      message,
    ).then((review) => {
      if (review.length) setReactions((prev) => prev.map((r) => (r === added ? { ...r, review } : r)));
    });
    setExtraLog(ctx.log);
    commitFlow(flow);
    if (reply.newFacts.length > 0) setFacts((prev) => mergeFacts(prev, reply.newFacts));
    setSaved(false);
    scrollToReplyRef.current = true;
  }

  async function handleCounselorQuestion(question: string, onText: (textSoFar: string) => void) {
    const note = await requestCounselorAnswer(buildSession(), question, onText);
    if (currentCallRef.current !== callId) return;
    setCounselorNotes((prev) => [...prev, note]);
    setSaved(false);
  }

  /** Keeps what was said, in order, without an AI request. A pending card proposal stays open. */
  function handleRecordOnly({ tags, remark }: CallTurnInput) {
    const question = [...tags.map((t) => `[${t}]`), remark].filter(Boolean).join(" ");
    const mine = myQuestions.length ? { myQuestions } : {};
    setReactions((prev) => [...prev, { question, tags, remark, kind: "reaction", answer: "", recordOnly: true, ...mine }]);
    setMyQuestions([]);
    setSaved(false);
  }

  async function handleAskReaction(input: CallTurnInput, onText: (textSoFar: string) => void) {
    // A remark sent while a proposal is pending answers it: a decline ends it, anything else moves past it.
    // (Clear acceptances never get here — the composer turns them into handleAcceptProposal.)
    const current = extraFlowRef.current;
    const pending = current?.status === "proposed" ? current : null;
    const log = pending
      ? [...extraLog, logEntry(pending, classifyProposalAnswer(input.remark) === "decline" ? "declined" : "dismissed")]
      : extraLog;
    const flow = pending ? null : current;
    const reply = await requestCallFollowUp(
      { ...buildSession(), extraFlow: flow ?? undefined, extraCardLog: log },
      input,
      onText,
    );
    const question = [...input.tags.map((t) => `[${t}]`), input.remark].filter(Boolean).join(" ");
    const mine = myQuestions.length ? { myQuestions } : {};
    recordReply({ question, tags: input.tags, remark: input.remark, kind: "reaction", ...mine }, reply, { log, flow });
    // A question recorded while the reply was being written still waits for its answer.
    setMyQuestions((prev) => prev.slice(myQuestions.length));
  }

  async function handleCloseCall() {
    setClosingLoading(true);
    setClosingError(null);
    scrollTo(closingRef.current);
    try {
      const result = await requestCallClosing(buildSession());
      setClosing(result);
      setSaved(false);
      scrollTo(closingRef.current);
    } catch (e) {
      setClosingError(e instanceof Error ? e.message : "마무리 메시지 생성 중 오류가 발생했어요.");
    } finally {
      setClosingLoading(false);
    }
  }

  /** Applies an edit to the flow while it is at rest (not picking or interpreting). */
  function editFlow(patch: Partial<ExtraCardFlow>) {
    const flow = extraFlowRef.current;
    if (!flow || extraBusyRef.current || flow.status === "selecting" || flow.status === "interpreting") return;
    const next: ExtraCardFlow = { ...flow, ...patch, error: undefined };
    if (next.colorIds && next.colorIds.length > next.count) next.colorIds = next.colorIds.slice(0, next.count);
    commitFlow({ ...next, status: settledStatus(next) });
    setSaved(false);
  }

  function handleAcceptProposal(by: "button" | "remark") {
    const flow = extraFlowRef.current;
    if (!flow || flow.status !== "proposed") return;
    commitFlow({ ...flow, status: "accepted", acceptedBy: by });
    setSaved(false);
    scrollTo(extraFlowElRef.current);
  }

  function handleStartFollowReading() {
    if (!extraFlowRef.current) {
      commitFlow({
        id: newId("proposal"),
        status: "accepted",
        source: "manual",
        question: "",
        purpose: "",
        count: 1,
        spread: "",
        cardIds: [],
        placements: {},
      });
    }
    scrollTo(extraFlowElRef.current);
  }

  function handleSelectFollowSpread(id: string) {
    const flow = extraFlowRef.current;
    if (!flow || flow.spreadId === id) return;
    // Positions belong to one spread, so cards placed on another spread can't carry over.
    editFlow({ spreadId: id, positionNames: undefined, placements: {} });
  }

  /** Tapping a picked color removes it; tapping another when full replaces the last one. */
  function handleToggleColor(colorId: string) {
    const flow = extraFlowRef.current;
    if (!flow || flow.kind !== "color") return;
    const picked = flow.colorIds ?? [];
    const colorIds = picked.includes(colorId)
      ? picked.filter((id) => id !== colorId)
      : [...picked.slice(0, flow.count - 1), colorId];
    editFlow({ colorIds, acceptedBy: flow.acceptedBy ?? (flow.source === "ai" ? "button" : undefined) });
  }

  /** Opening the picker counts as accepting an AI proposal by button. */
  function startPicking(flow: ExtraCardFlow, activeSlotId?: string) {
    commitFlow({
      ...flow,
      status: "selecting",
      activeSlotId,
      acceptedBy: flow.acceptedBy ?? (flow.source === "ai" ? "button" : undefined),
      error: undefined,
    });
  }

  function canPick(flow: ExtraCardFlow | null): flow is ExtraCardFlow {
    return (
      !!flow &&
      !extraBusyRef.current &&
      !!flow.question.trim() &&
      (flow.status === "proposed" || flow.status === "accepted" || flow.status === "selected")
    );
  }

  function handleExtraPickStart() {
    const flow = extraFlowRef.current;
    if (!canPick(flow) || flow.kind !== "supplement" || flow.cardIds.length >= flow.count) return;
    startPicking(flow);
  }

  function handleFollowSlotClick(positionId: string) {
    const flow = extraFlowRef.current;
    if (!canPick(flow) || flow.kind !== "spread" || !flow.spreadId) return;
    startPicking(flow, positionId);
  }

  function handleExtraPick(cardId: string) {
    const flow = extraFlowRef.current;
    if (!flow || flow.status !== "selecting") return;
    if (flow.kind === "spread") {
      if (!flow.activeSlotId) return;
      const placed = { ...(flow.placements ?? {}), [flow.activeSlotId]: cardId };
      const next: ExtraCardFlow = { ...flow, placements: placed, activeSlotId: undefined, status: "accepted" };
      commitFlow({ ...next, status: settledStatus(next) });
      setSaved(false);
      return;
    }
    if (flow.cardIds.includes(cardId)) return;
    const cardIds = [...flow.cardIds, cardId];
    const done = cardIds.length >= flow.count;
    const next: ExtraCardFlow = { ...flow, cardIds, status: done ? "selected" : "selecting" };
    commitFlow(next);
    setSaved(false);
    if (done) interpretExtra(next);
  }

  function handleFollowClearSlot() {
    const flow = extraFlowRef.current;
    if (!flow || flow.status !== "selecting" || flow.kind !== "spread" || !flow.activeSlotId) return;
    const placed = { ...(flow.placements ?? {}) };
    delete placed[flow.activeSlotId];
    commitFlow({ ...flow, placements: placed, activeSlotId: undefined, status: "accepted" });
    setSaved(false);
  }

  function handleExtraPickCancel() {
    const flow = extraFlowRef.current;
    if (!flow || flow.status !== "selecting") return;
    const next: ExtraCardFlow = { ...flow, activeSlotId: undefined, status: "accepted" };
    commitFlow({ ...next, status: settledStatus(next) });
  }

  function handleExtraRemoveCard(index: number) {
    const flow = extraFlowRef.current;
    if (!flow) return;
    editFlow({ cardIds: flow.cardIds.filter((_, i) => i !== index) });
  }

  function handleExtraSkip() {
    const flow = extraFlowRef.current;
    if (!flow || extraBusyRef.current || flow.status === "interpreting") return;
    if (flow.question.trim() || flow.source === "ai") {
      setExtraLog((prev) => [...prev, logEntry(flow, flow.status === "proposed" ? "declined" : "dismissed")]);
    }
    commitFlow(null);
    setSaved(false);
  }

  async function interpretExtra(flow: ExtraCardFlow) {
    if (extraBusyRef.current || !flow.kind || !flow.question.trim()) return;
    if (flow.kind === "color" ? !flow.colorIds?.length : flowMissingSlots(flow) > 0) return;
    if (flow.kind === "supplement" && flow.cardIds.length === 0) return;
    extraBusyRef.current = true;
    commitFlow({ ...flow, status: "interpreting", error: undefined });
    try {
      setPreview("");
      const reply = await requestFollowReading(buildSession(), flow, setPreview);
      const question = flow.question.trim();
      const reading: CallFollowReading = {
        id: newId("reading"),
        order: followReadings.length + 1,
        kind: flow.kind,
        question,
        purpose: flow.purpose || undefined,
        ...(flow.kind === "spread"
          ? { spreadId: flow.spreadId, positionNames: flow.positionNames, placements: { ...(flow.placements ?? {}) } }
          : flow.kind === "belline"
            ? { belline: flow.belline }
          : flow.kind === "color"
            ? { colorIds: [...(flow.colorIds ?? [])] }
            : { cardIds: [...flow.cardIds] }),
        result: {
          conclusion: reply.extraReading?.directAnswer ?? "",
          cards: reply.extraReading?.cards ?? "",
          relation: reply.extraReading?.relation ?? "",
          script: reply.answer,
          nextQuestion: reply.nextQuestion || undefined,
        },
        createdAt: new Date().toISOString(),
      };
      const log = [...extraLog, logEntry(flow, "drawn", reading.id)];
      if (flow.kind === "supplement") {
        const note = reading.result.conclusion || reply.answer;
        setExtraCards((prev) => [...prev, ...flow.cardIds.map((cardId) => ({ id: newId("extra"), cardId, label: question, note }))]);
      }
      setFollowReadings((prev) => [...prev, reading]);
      recordReply(
        { question: `[후속 리딩 ${reading.order}] ${question}`, kind: "extra-card", readingId: reading.id },
        reply,
        { log, flow: null },
        reading,
      );
    } catch (e) {
      // Keep the picked cards and the question so a retry costs only a tap.
      commitFlow({
        ...flow,
        status: "selected",
        error: e instanceof Error ? e.message : "후속 리딩 해석 중 오류가 발생했어요.",
      });
    } finally {
      extraBusyRef.current = false;
    }
  }

  function handleExtraInterpret() {
    const flow = extraFlowRef.current;
    if (!flow || flow.status === "interpreting" || flow.status === "selecting") return;
    interpretExtra({ ...flow, status: "selected" });
  }

  function handleRemoveFact(index: number) {
    setFacts((prev) => prev.filter((_, i) => i !== index));
    setSaved(false);
  }

  function handleSave() {
    saveCallSession(buildSession());
    refreshSessions();
    setSaved(true);
  }

  function handleExport() {
    const json = exportCallSessionsJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `taro-call-sessions-backup-${todayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setBackupStatusIsError(false);
    setBackupStatus("백업 파일을 내려받았어요.");
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const count = importCallSessionsJson(text);
      setBackupStatusIsError(false);
      setBackupStatus(`${count}개의 상담 세션을 가져왔어요.`);
      refreshSessions();
    } catch (err) {
      setBackupStatusIsError(true);
      setBackupStatus(err instanceof Error ? err.message : "가져오기에 실패했어요.");
    }
  }

  const activePosition = spread?.positions.find((p) => p.id === activeSlotId);

  const disclaimer = (
    <p className="call-disclaimer">
      ⚠️ 이 모드는 채팅 상담을 돕는 보조 도구예요. AI 답변은 초안이니 보내기 전에 꼭 읽고
      제안해요. 의료·법률·재정적 결정을 대신하지 않고, 제3자의 마음이나 미래를 단정하지 않아요.
      사연, 카드 정보, 붙여넣은 채팅은 답변 생성을 위해 외부 AI(Anthropic Claude API)로
      전송되니, 실제 서비스에서는 내담자에게 이를 안내하고 동의를 받아주세요.
    </p>
  );

  const bellineFold = (
    <details className="call-fold no-print">
      <summary>
        🔮 벨린 O/X {belline?.cards.length ? `· ${bellineAnswer(belline) ?? "?"} (${bellineCardNames(belline)})` : "함께 보기 (선택)"}
      </summary>
      <BellinePicker
        draw={belline}
        onChange={(draw) => {
          setBelline(draw);
          setSaved(false);
        }}
        locked={loading}
        withQuestion
      />
      {script && <p className="call-card-strip__note">벨린 카드를 바꾸면 답변을 다시 생성해주세요.</p>}
    </details>
  );

  if (step === "setup") {
    return (
      <div className="app-shell call-mode">
        <header className="app-header no-print">
          <button type="button" className="btn btn--ghost" onClick={onExit}>
            ‹ 학습 모드로
          </button>
          <h1>💬 채팅상담 모드</h1>
          <div className="app-header__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setShowSettings(true)}>
              {apiKeyPresent ? "설정" : "AI 설정 필요"}
            </button>
          </div>
        </header>

        {disclaimer}

        <ChatSetup
          session={session}
          onSessionChange={setSession}
          spreadId={spreadId}
          onSelectSpread={setSpreadId}
          positionNames={positionNames}
          onPositionNames={setPositionNames}
          apiKeyPresent={apiKeyPresent}
        />

        <button type="button" className="btn btn--primary btn--large" disabled={!canStart} onClick={handleStart}>
          상담 시작하기
        </button>

        <section className="setup-section">
          <h2>저장된 상담</h2>
          {sessions.length === 0 ? (
            <p className="reading-list__empty">저장된 상담이 없습니다.</p>
          ) : (
            <ul className="reading-list">
              {sessions.map((s) => {
                const sSpread = CHAT_SPREADS_BY_ID[s.spreadId];
                return (
                  <li key={s.id} className="reading-list__item">
                    <button type="button" className="reading-list__open" onClick={() => openSession(s)}>
                      <span className="reading-list__name">{s.session.querentName || "(이름 없음)"}</span>
                      <span className="reading-list__meta">
                        {s.session.date} · {sSpread?.name ?? s.spreadId}
                      </span>
                      <span className="reading-list__question">{s.session.question}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => handleDeleteSession(s.id)}
                      aria-label="삭제"
                    >
                      삭제
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="backup-panel">
            <p className="backup-panel__desc">
              상담 세션도 이 기기의 브라우저에만 저장돼요. 다른 기기로 옮기거나 만약을 대비해 파일로
              내려받아두세요.
            </p>
            <div className="backup-panel__actions">
              <button type="button" className="btn btn--ghost" onClick={handleExport}>
                내보내기
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => fileInputRef.current?.click()}>
                가져오기
              </button>
              <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImportFile} />
            </div>
            {backupStatus && (
              <p className={backupStatusIsError ? "backup-panel__status backup-panel__status--error" : "backup-panel__status"}>
                {backupStatus}
              </p>
            )}
          </div>
        </section>

        {showSettings && <SettingsPanel onClose={handleCloseSettings} />}
      </div>
    );
  }

  return (
    <div className="app-shell call-mode">
      <header className="app-header no-print">
        <button
          type="button"
          className={`btn btn--ghost${confirmLeave ? " call-actions__confirm" : ""}`}
          onClick={handleLeaveClick}
        >
          {confirmLeave ? "저장 안 한 상담이 지워져요" : "‹ 처음으로"}
        </button>
        <h1>💬 채팅상담 모드</h1>
        <div className="app-header__actions">
          <button type="button" className="btn btn--ghost" onClick={() => setShowSettings(true)}>
            설정
          </button>
        </div>
      </header>

      <details className="call-disclaimer call-disclaimer--compact">
        <summary>⚠️ 보조 도구 · 개인정보 안내</summary>
        의료·법률·재정적 결정을 대신하지 않고, 제3자의 마음이나 미래를 단정하지 않아요. 카드 정보와
        입력한 사연과 채팅은 답변 생성을 위해 외부 AI(Anthropic Claude API)로 전송돼요. 이름·연락처 등
        민감한 정보는 입력하지 마세요.
      </details>

      <p className="call-summary">
        <strong>{session.querentName || "(이름 없음)"}</strong> · Q. {session.question}
      </p>
      <details className="call-fold">
        <summary>📝 사연 전체 보기</summary>
        <p className="call-fold__body-text">{session.question}</p>
      </details>

      {!script ? (
        <>
          {spread && <SpreadBoard spread={spread} placements={placements} onSlotClick={handleSlotClick} />}
          {bellineFold}
          <CallScriptPanel
            loading={loading}
            error={error}
            onGenerate={handleGenerateScript}
            canGenerate={canGenerate}
            hint={generateHint}
            preview={preview}
          />
          {spread && canGenerate && (
            <CopyButton text={handoffText(session, spread, placements, belline)} label="📋 카드와 사연 복사 (지피티에 넘길 때)" />
          )}
          <div className="call-actions no-print">
            <button type="button" className="btn" onClick={handleSave}>
              {saved ? "저장됨 ✓" : "저장"}
            </button>
          </div>
        </>
      ) : (
        <>
          {followReadings.length > 0 && (
            <CallReadingNav
              initialQuestion={session.question}
              readings={followReadings}
              selectedId={viewedReading?.id ?? null}
              onSelect={setViewReadingId}
            />
          )}

          {viewedReading ? (
            <section className="call-zone" aria-label="카드 해석">
              <CallFollowReadingView reading={viewedReading} />
            </section>
          ) : (
            <>
              {spread && (
                <CallCardStrip
                  spread={spread}
                  placements={placements}
                  extraCards={extraCards}
                  onSlotClick={handleSlotClick}
                />
              )}
              {bellineFold}
              {spread && (
                <CopyButton text={handoffText(session, spread, placements, belline)} label="📋 카드와 사연 복사 (지피티에 넘길 때)" />
              )}

              <section className="call-zone" aria-label="카드 해석">
                <CallInterpretation script={script} reactions={reactions} facts={facts} onRemoveFact={handleRemoveFact} />
                {canReport && (
                  <button
                    type="button"
                    className="btn no-print"
                    onClick={() => handleOpenReport()}
                    disabled={!!reportProgress}
                  >
                    {reportProgress ?? "📄 내담자에게 보낼 PDF 만들기"}
                  </button>
                )}
                {reportError && (
                  <p className="call-error no-print" role="alert">
                    {reportError}
                  </p>
                )}
              </section>
            </>
          )}

          <section className="call-zone" aria-label="후속 상담" ref={followUpRef}>
            {reactions.length > 0 && (
              <>
                <h2 className="call-zone__title">상담 대화</h2>
                <CallFollowUp
                  reactions={reactions}
                  readings={followReadings}
                  onRemoveRecord={(turn) => {
                    setReactions((prev) => prev.filter((r) => r !== turn));
                    setSaved(false);
                  }}
                />
              </>
            )}
            <div ref={extraFlowElRef}>
              {extraFlow && (
                <CallFollowFlow
                  story={session.question}
                  flow={extraFlow}
                  preview={preview}
                  usedCardIds={usedCardIds}
                  onEdit={editFlow}
                  onSelectSpread={handleSelectFollowSpread}
                  onToggleColor={handleToggleColor}
                  onPickStart={handleExtraPickStart}
                  onSlotClick={handleFollowSlotClick}
                  onPick={handleExtraPick}
                  onClearSlot={handleFollowClearSlot}
                  onPickCancel={handleExtraPickCancel}
                  onRemoveCard={handleExtraRemoveCard}
                  onInterpret={handleExtraInterpret}
                  onSkip={handleExtraSkip}
                />
              )}
            </div>
          </section>

          {/* The input sits under the newest reply, like a chat, so the counselor never scrolls back up. */}
          <section className="call-zone" aria-label="상담 진행">
            {reactions.every((r) => r.recordOnly) && <CallGuide script={script} onCloseCall={handleCloseCall} />}
            <MyQuestion
              waiting={myQuestions}
              disabled={loading}
              onAdd={(q) => {
                setMyQuestions((prev) => [...prev, q]);
                setSaved(false);
              }}
              onRemove={(index) => {
                setMyQuestions((prev) => prev.filter((_, i) => i !== index));
                setSaved(false);
              }}
            />
            <CallComposer
              onGenerate={handleAskReaction}
              onRecord={handleRecordOnly}
              disabled={loading || closingLoading || extraFlow?.status === "interpreting"}
              proposalPending={extraFlow?.status === "proposed"}
              onAcceptProposal={() => handleAcceptProposal("remark")}
            />
            <AskAssistant notes={counselorNotes} disabled={loading}
              onRemove={(note) => {
                setCounselorNotes((prev) => prev.filter((n) => n !== note));
                setSaved(false);
              }}
              onAsk={handleCounselorQuestion}
            />
            <div className="call-actions no-print">
              <button type="button" className="btn btn--ghost" onClick={handleStartFollowReading} disabled={!!extraFlow}>
                🔮 후속 리딩 시작
              </button>
              <button type="button" className="btn" onClick={handleCloseCall} disabled={closingLoading}>
                {closingLoading ? "마무리 메시지 만드는 중…" : closing ? "마무리 메시지 다시 만들기" : "👋 상담 마무리"}
              </button>
            </div>
            <div ref={closingRef}>
              <CallClosingPanel closing={closing} loading={closingLoading} error={closingError} onGenerate={handleCloseCall} />
            </div>
          </section>

          {loading && (
            <div className="call-loading" role="status">
              <span className="call-spinner" aria-hidden="true" />
              <span>답변을 다시 만드는 중이에요…</span>
            </div>
          )}
          {loading && <StreamPreview text={preview} />}
          {!loading && error && (
            <div className="call-error" role="alert">
              <p>{error}</p>
              <button type="button" className="btn" onClick={handleGenerateScript} disabled={!canGenerate}>
                다시 시도
              </button>
            </div>
          )}

          <div className="call-actions no-print">
            <button
              type="button"
              className={`btn${confirmRegen ? " call-actions__confirm" : ""}`}
              onClick={handleRegenerateClick}
              disabled={loading || !canGenerate}
            >
              {loading ? "생성 중…" : confirmRegen ? "한 번 더 누르면 대화가 초기화돼요" : "최초 해석 다시 생성"}
            </button>
            <button type="button" className="btn" onClick={handleSave}>
              {saved ? "저장됨 ✓" : "저장"}
            </button>
          </div>
          <p className="call-save-note no-print">
            {saved
              ? "이 기기의 브라우저에만 저장됐어요. 이후 바뀐 내용은 다시 저장해야 남아요."
              : "저장하지 않으면 '처음으로'를 누를 때 이 상담 내용(입력한 발언 포함)은 사라져요. 저장하면 이 기기에만 보관돼요."}
          </p>
        </>
      )}

      {showSettings && <SettingsPanel onClose={handleCloseSettings} />}

      {showReport && spread && script && (
        <ReportView
          session={session}
          spread={spread}
          placements={placements}
          script={script}
          closing={closing}
          yearReport={isYearSpread(spread.id) ? yearReport : null}
          onYearReportChange={(next) => {
            setYearReport(next);
            setSaved(false);
          }}
          onRewrite={() => handleOpenReport(true)}
          onClose={() => setShowReport(false)}
        />
      )}

      {activePosition && (
        <CardPickerPanel
          slotLabel={activePosition.label}
          slotHint={activePosition.hint}
          usedCardIds={usedCardIds}
          currentCardId={placements[activePosition.id]}
          onPick={handlePick}
          onClear={handleClearSlot}
          onClose={() => setActiveSlotId(null)}
        />
      )}
    </div>
  );
}
