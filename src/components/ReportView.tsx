import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { SpreadTemplate, SpreadPosition } from "../data/spreads";
import { CARDS_BY_ID, type CardDef } from "../data/cards";
import { shortLabel } from "../data/spreadLabels";
import { analyzeCardMix } from "../lib/cardMix";
import { splitMessages } from "./ChatMessages";
import type { CallClosing, CallScript, SessionInfo } from "../lib/types";
import "../styles/report.css";

/** A tall page that fills a phone screen; only in effect while the report is open. */
const PAGE_RULE = "@page { size: 105mm 187mm; margin: 8mm 7mm; }";
const THUMB_WIDTH = 240;
const ELEMENT_STYLE = ["🔥", "💧", "🌬️", "🌱"];

interface Placed {
  position: SpreadPosition;
  card: CardDef;
}

interface ReportViewProps {
  session: SessionInfo;
  spread: SpreadTemplate;
  placements: Record<string, string>;
  script: CallScript;
  closing: CallClosing | null;
  onClose: () => void;
}

/** The original scans are ~430KB each; small copies keep the PDF light enough to send in a chat. */
function shrink(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = THUMB_WIDTH;
      canvas.height = Math.round((img.naturalHeight / img.naturalWidth) * THUMB_WIDTH);
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(src);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

/** Which placed cards a message talks about, judged from its first line ("3월 · 컵 여왕"). */
function cardsForHeading(heading: string, placed: Placed[]): Placed[] {
  const byMonth = placed.filter(({ position }) => {
    const month = position.label.match(/(\d+)월/)?.[1];
    return month && new RegExp(`(^|[^0-9])${month}월`).test(heading);
  });
  if (byMonth.length) return byMonth.slice(0, 3);
  const afterDot = heading.split("·").slice(1).join("·") || heading;
  return placed
    .filter(
      ({ position, card }) =>
        heading.includes(position.label) || afterDot.includes(card.nameKo.replace(/^\d+\.\s*/, "")),
    )
    .slice(0, 3);
}

function parseBlock(message: string): { heading: string; body: string } {
  const [first, ...rest] = message.split("\n");
  if (rest.length === 0 || first.length > 40) return { heading: "", body: message };
  return { heading: first, body: rest.join("\n") };
}

/** A client-facing report of the reading, saved as PDF through the browser's print dialog. */
export function ReportView({ session, spread, placements, script, closing, onClose }: ReportViewProps) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);

  const placed: Placed[] = spread.positions.flatMap((position) => {
    const card = CARDS_BY_ID[placements[position.id]];
    return card ? [{ position, card }] : [];
  });
  const mix = analyzeCardMix(spread, placements);
  const name = session.querentName.trim();

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = PAGE_RULE;
    document.head.appendChild(style);
    document.body.classList.add("report-open");
    return () => {
      style.remove();
      document.body.classList.remove("report-open");
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all(placed.map(async ({ card }) => [card.id, await shrink(card.imagePath)] as const)).then((entries) => {
      if (cancelled) return;
      setThumbs(Object.fromEntries(entries));
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
    // The placed cards don't change while the report is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function save() {
    const title = document.title;
    // Browsers suggest the page title as the PDF file name.
    document.title = `타로리딩_${name || "리포트"}_${session.date}`;
    window.addEventListener("afterprint", () => (document.title = title), { once: true });
    window.print();
  }

  const editable = { contentEditable: true, suppressContentEditableWarning: true } as const;
  const thumb = ({ card }: Placed) => thumbs[card.id] && <img key={card.id} src={thumbs[card.id]} alt={card.nameKo} />;
  const ending = closing
    ? [closing.punchline, closing.considerations, closing.closingLine].filter(Boolean)
    : [script.closing].filter(Boolean);

  return createPortal(
    <div className="report-root" role="dialog" aria-label="PDF 리포트 미리보기">
      <div className="report-toolbar">
        <button type="button" className="btn btn--primary" onClick={save} disabled={!ready}>
          {ready ? "PDF로 저장" : "카드 준비 중…"}
        </button>
        <button type="button" className="btn" onClick={onClose}>
          닫기
        </button>
        <p>
          인쇄 창의 "대상"에서 <strong>PDF로 저장</strong>을 고르세요. 글은 눌러서 바로 고칠 수 있어요. 고친 글은 이
          창을 닫으면 사라져요.
        </p>
      </div>

      <article className="report">
        <header className="report-cover">
          <p className="report-cover__stars">✦ ✦ ✦</p>
          <p className="report-cover__kicker">TAROT READING</p>
          <h1 {...editable}>{spread.name}</h1>
          <p className="report-cover__name" {...editable}>
            {name ? `${name}님을 위한 타로 이야기` : "당신을 위한 타로 이야기"}
          </p>
          <p className="report-cover__date">{session.date}</p>
        </header>

        <section className="report-section">
          <h2>✦ 먼저 전하는 이야기</h2>
          <p className="report-quote" {...editable}>
            {script.coreConclusion}
          </p>

          {mix && (
            <>
              <h2>✦ 카드 속 기운</h2>
              <ul className="report-elements">
                {mix.counts.map((c, i) => (
                  <li key={c.name} className={mix.dominant.includes(c) ? "report-elements__top" : undefined}>
                    <span className="report-elements__name">
                      {ELEMENT_STYLE[i]} {c.name.replace(/\(.*\)/, "")}
                    </span>
                    <span className="report-elements__bar">
                      <span style={{ width: `${(c.count / mix.total) * 100}%` }} />
                    </span>
                    <span>{c.count}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="report-section report-overview">
          <h2>✦ 펼쳐진 카드</h2>
          <ul className="report-grid">
            {placed.map((p) => (
              <li key={p.position.id}>
                {thumb(p)}
                <span className="report-grid__pos">{shortLabel(spread.id, p.position.id, p.position.label)}</span>
                <span className="report-grid__name">{p.card.nameKo}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="report-section report-readings">
          <h2>✦ 카드별 이야기</h2>
          {splitMessages(script.detail).map((message) => {
            const { heading, body } = parseBlock(message);
            const cards = heading ? cardsForHeading(heading, placed) : [];
            const summary = /종합|조언/.test(heading);
            return (
              <div key={message} className={`report-block${summary ? " report-block--summary" : ""}`}>
                {!summary && cards.length > 0 && <div className="report-block__cards">{cards.map(thumb)}</div>}
                <div className="report-block__text">
                  {heading && <h3 {...editable}>{heading}</h3>}
                  <p {...editable}>{body}</p>
                </div>
              </div>
            );
          })}
        </section>

        {ending.length > 0 && (
          <footer className="report-ending">
            <p className="report-cover__stars">✦</p>
            {ending.map((line, i) => (
              <p key={line} className={i === 0 ? "report-ending__punchline" : undefined} {...editable}>
                {line}
              </p>
            ))}
          </footer>
        )}
      </article>
    </div>,
    document.body,
  );
}
