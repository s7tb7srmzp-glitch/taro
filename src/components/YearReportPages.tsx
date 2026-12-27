import { useEffect, useLayoutEffect, useRef, type FocusEvent, type ReactNode } from "react";
import type { CardDef } from "../data/cards";
import { momentNames, reportTitle } from "../lib/yearReport";
import type { SessionInfo, YearReport } from "../lib/types";
import { Crescent, Envelope, NightSky } from "./NightLetterArt";
import "@fontsource/nanum-myeongjo/800.css";
import "../styles/year-report.css";

interface YearReportPagesProps {
  session: SessionInfo;
  spreadId: string;
  report: YearReport;
  overallCard: CardDef;
  /** January to December. */
  monthCards: CardDef[];
  onChange: (report: YearReport) => void;
  /** Names the pages whose text no longer fits, so nothing is cut off unnoticed. */
  onOverflow: (pages: string[]) => void;
}

const cardName = (card: CardDef) => card.nameKo.replace(/^\d+\.\s*/, "");

function Page({ name, kind, children }: { name: string; kind: string; children: ReactNode }) {
  return (
    <section className={`yr-page yr-page--${kind}`} data-page={name}>
      <NightSky open={kind === "cover" || kind === "ending"} />
      {children}
    </section>
  );
}

/** The fixed pages of a year report: 18, and one more when it answers the client's own question. */
export function YearReportPages({
  session,
  spreadId,
  report,
  overallCard,
  monthCards,
  onChange,
  onOverflow,
}: YearReportPagesProps) {
  const rootRef = useRef<HTMLElement>(null);
  const lastOverflow = useRef("");
  const name = session.querentName.trim();
  const { year, answer, moments } = report;
  const names = momentNames(spreadId);
  const title = report.title ?? reportTitle(spreadId, year);
  const to = report.to ?? (name ? `${name}님께` : "당신께");
  const letter =
    report.letter ??
    `${name ? `${name}님,\n` : ""}${year}년의 열두 달을 편지에 담았어요.\n한 번에 다 읽지 않아도 괜찮아요.\n그달이 오면 다시 펼쳐 보세요.`;

  function measure() {
    const pages = [...(rootRef.current?.querySelectorAll<HTMLElement>(".yr-page") ?? [])];
    // Two pixels of tolerance: rounding, not text.
    const full = pages.filter((p) => p.scrollHeight > p.clientHeight + 2).map((p) => p.dataset.page ?? "");
    if (full.join() === lastOverflow.current) return;
    lastOverflow.current = full.join();
    onOverflow(full);
  }

  useLayoutEffect(measure);
  useEffect(() => {
    let open = true;
    document.fonts.ready.then(() => open && measure());
    return () => {
      open = false;
    };
    // Only the first text can appear before its font; later edits are measured as they are stored.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Text the counselor can click and correct; stored when it loses focus. */
  const edit = (current: string, apply: (text: string) => Partial<YearReport>, multiline = false) => ({
    contentEditable: true,
    suppressContentEditableWarning: true,
    onBlur: (e: FocusEvent<HTMLElement>) => {
      const text = e.currentTarget.innerText.replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, multiline ? "\n" : " ").trim();
      if (text !== current) onChange({ ...report, ...apply(text) });
    },
  });
  const editMonth = (index: number, field: "line" | "body") =>
    edit(report.months[index][field], (text) => ({
      months: report.months.map((m, i) => (i === index ? { ...m, [field]: text } : m)),
    }));

  const editGroup = (index: number) =>
    edit(moments?.groups[index].reason ?? "", (reason) => ({
      moments: moments && { ...moments, groups: moments.groups.map((g, i) => (i === index ? { ...g, reason } : g)) },
    }));

  return (
    <article className="yr" ref={rootRef}>
      <Page name="표지" kind="cover">
        <Crescent className="yr-moon" />
        <p className="yr-kicker">밤편지타로</p>
        <h1 {...edit(title, (text) => ({ title: text }))}>{title}</h1>
        <p className="yr-to" {...edit(to, (text) => ({ to: text }))}>
          {to}
        </p>
        <Envelope className="yr-envelope" />
      </Page>

      <Page name="첫 이야기" kind="opening">
        <div className="yr-paper">
          <Crescent className="yr-moon" />
          <p className="yr-letter" {...edit(letter, (text) => ({ letter: text }), true)}>
            {letter}
          </p>
          <p className="yr-kicker">새해의 한 문장</p>
          <p className="yr-sentence" {...edit(report.line, (line) => ({ line }))}>
            {report.line}
          </p>
        </div>
      </Page>

      <Page name="펼쳐진 카드" kind="cards">
        <h2 className="yr-kicker">펼쳐진 카드</h2>
        <figure className="yr-cards__overall">
          <img src={overallCard.imagePath} alt="" />
          <figcaption>
            <span>총운</span> {cardName(overallCard)}
          </figcaption>
        </figure>
        <ol className="yr-cards__months">
          {monthCards.map((card, i) => (
            <li key={card.id}>
              <img src={card.imagePath} alt="" />
              <p>
                <span>{i + 1}월</span> {cardName(card)}
              </p>
            </li>
          ))}
        </ol>
      </Page>

      <Page name="총운" kind="reading yr-page--overall">
        <p className="yr-kicker">총운 · {cardName(overallCard)}</p>
        <h2 {...edit(report.line, (line) => ({ line }))}>{report.line}</h2>
        <img src={overallCard.imagePath} alt="" />
        <p className="yr-body" {...edit(report.overall, (overall) => ({ overall }))}>
          {report.overall}
        </p>
        <Crescent className="yr-mark" />
      </Page>

      {answer && (
        <Page name="질문에 대한 답" kind="answer">
          <p className="yr-kicker">가장 궁금했던 것</p>
          <h2 {...edit(answer.line, (line) => ({ answer: { ...answer, line } }))}>{answer.line}</h2>
          {answer.months.length > 0 && (
            <ul className="yr-answer__months">
              {answer.months.map((month) => (
                <li key={month}>
                  <img src={monthCards[month - 1].imagePath} alt="" />
                  <p>
                    <span>{month}월</span> {cardName(monthCards[month - 1])}
                  </p>
                </li>
              ))}
            </ul>
          )}
          <div className="yr-paper">
            <p className="yr-body" {...edit(answer.body, (body) => ({ answer: { ...answer, body } }))}>
              {answer.body}
            </p>
          </div>
        </Page>
      )}

      {report.months.map((month, i) => (
        <Page key={i} name={`${i + 1}월`} kind="reading yr-page--month">
          <p className="yr-kicker">
            {i + 1}월 · {cardName(monthCards[i])}
          </p>
          <h2 {...editMonth(i, "line")}>{month.line}</h2>
          <img src={monthCards[i].imagePath} alt="" />
          <p className="yr-body" {...editMonth(i, "body")}>
            {month.body}
          </p>
          <Crescent className="yr-mark" />
        </Page>
      ))}

      {moments && (
        <Page name="기억해야 할 순간" kind="summary">
          <h2>{year}년, 기억해야 할 순간</h2>
          <div className="yr-paper">
            <ol className="yr-moments">
              {moments.groups.map((group, i) => (
                <li key={i}>
                  <p className="yr-moments__title">
                    {names[i]} · {group.months.map((m) => `${m}월`).join(", ")}
                  </p>
                  <p {...editGroup(i)}>{group.reason}</p>
                </li>
              ))}
            </ol>
            <p className="yr-moments__title yr-moments__advice">{year}년의 핵심 조언</p>
            <p {...edit(moments.advice, (advice) => ({ moments: { ...moments, advice } }))}>{moments.advice}</p>
          </div>
        </Page>
      )}

      <Page name="열두 달의 한마디" kind="summary">
        <h2>{year}년, 열두 달의 한마디</h2>
        <div className="yr-paper">
          <ol>
            {report.months.map((month, i) => (
              <li key={i}>
                <span>{i + 1}월</span>
                {month.line}
              </li>
            ))}
          </ol>
          <p className="yr-body" {...edit(report.closing, (closing) => ({ closing }))}>
            {report.closing}
          </p>
        </div>
      </Page>

      <Page name="마무리" kind="ending">
        <Crescent className="yr-moon" />
        <p className="yr-ending">당신의 마음에 보내는 밤편지</p>
        <p className="yr-kicker">밤편지타로</p>
        <Envelope className="yr-envelope" />
      </Page>
    </article>
  );
}
