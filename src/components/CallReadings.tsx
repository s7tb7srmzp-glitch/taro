import type { CallFollowReading } from "../lib/types";
import { CARDS_BY_ID } from "../data/cards";
import { COLOR_CARDS_BY_ID } from "../data/colorTarot";
import { CHAT_SPREADS_BY_ID, chatSpread } from "../data/chatSpreads";
import { bellineAnswer, bellineCardNames } from "../lib/belline";
import { ChatMessages, CopyButton } from "./ChatMessages";
import { CallCardStrip } from "./CallCardStrip";
import { CardFace } from "./CardFace";

export function readingTypeLabel(reading: CallFollowReading): string {
  if (reading.kind === "spread") {
    return `새 스프레드 · ${(reading.spreadId && CHAT_SPREADS_BY_ID[reading.spreadId]?.name) || reading.spreadId}`;
  }
  if (reading.kind === "belline") return `벨린 O/X · ${bellineAnswer(reading.belline) ?? ""}`;
  if (reading.kind === "color") {
    return `컬러타로 · ${(reading.colorIds ?? []).map((id) => COLOR_CARDS_BY_ID[id]?.name ?? id).join(", ")}`;
  }
  return `보충 카드 ${reading.cardIds?.length ?? 0}장`;
}

interface CallReadingNavProps {
  initialQuestion: string;
  readings: CallFollowReading[];
  /** null = the initial reading. */
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

/** Switches the top of the call screen between the initial reading and each follow-up reading. */
export function CallReadingNav({ initialQuestion, readings, selectedId, onSelect }: CallReadingNavProps) {
  const items = [
    { id: null, title: "최초 리딩", question: initialQuestion },
    ...readings.map((r) => ({ id: r.id as string | null, title: `후속 ${r.order}`, question: r.question })),
  ];
  return (
    <nav className="call-reading-nav no-print" aria-label="리딩 기록">
      {items.map((item) => (
        <button
          key={item.id ?? "initial"}
          type="button"
          aria-pressed={selectedId === item.id}
          className={`call-reading-nav__item${selectedId === item.id ? " call-reading-nav__item--on" : ""}`}
          onClick={() => onSelect(item.id)}
        >
          <span className="call-reading-nav__title">{item.title}</span>
          <span className="call-reading-nav__question">{item.question}</span>
        </button>
      ))}
    </nav>
  );
}

/** A past follow-up reading: its cards (in its own spread) and the result, read-only. */
export function CallFollowReadingView({ reading }: { reading: CallFollowReading }) {
  const spread = reading.kind === "spread" ? chatSpread(reading.spreadId, reading.positionNames) : undefined;
  return (
    <div className="call-reading call-follow-reading">
      <p className="call-follow-reading__meta">
        후속 리딩 {reading.order} · {readingTypeLabel(reading)}
      </p>
      <p className="call-follow-reading__question">Q. {reading.question}</p>

      {reading.kind === "belline" && reading.belline ? (
        <p className="belline__summary">
          <strong>{bellineAnswer(reading.belline)}</strong> {bellineCardNames(reading.belline)}
        </p>
      ) : reading.kind === "color" ? (
        <ul className="color-grid color-grid--result">
          {(reading.colorIds ?? []).map((id) => {
            const color = COLOR_CARDS_BY_ID[id];
            return (
              <li key={id} className="color-grid__item">
                <span className="color-grid__swatch" style={{ background: color?.swatch }} />
                <span className="color-grid__name">{color?.name ?? id}</span>
              </li>
            );
          })}
        </ul>
      ) : spread ? (
        <CallCardStrip spread={spread} placements={reading.placements ?? {}} extraCards={[]} title="후속 배열" />
      ) : (
        <ul className="call-card-strip__list call-follow-reading__cards">
          {(reading.cardIds ?? []).map((id, i) => {
            const card = CARDS_BY_ID[id];
            return (
              <li key={id} className="call-card-strip__item call-card-strip__item--extra">
                {card && <CardFace card={card} size="sm" />}
                <span className="call-card-strip__pos">보충 {i + 1}</span>
                <span className="call-card-strip__name">{card?.nameKo ?? id}</span>
              </li>
            );
          })}
        </ul>
      )}

      {reading.result.conclusion && (
        <section className="call-core">
          <div className="call-core__head">
            <h3>💬 결론 메시지</h3>
            <CopyButton text={reading.result.conclusion} />
          </div>
          <p>{reading.result.conclusion}</p>
        </section>
      )}
      {reading.result.cards && (
        <details className="call-fold" open>
          <summary>🃏 카드별 해석</summary>
          <ChatMessages text={reading.result.cards} />
        </details>
      )}
      {reading.result.relation && (
        <details className="call-fold">
          <summary>🔗 기존 상담과 연결되는 부분</summary>
          <ChatMessages text={reading.result.relation} />
        </details>
      )}
      {reading.result.script && (
        <details className="call-fold">
          <summary>💬 그때 보낸 답장</summary>
          <ChatMessages text={reading.result.script} />
        </details>
      )}
    </div>
  );
}
