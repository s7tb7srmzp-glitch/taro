import { COLOR_CARDS, COLOR_CARDS_BY_ID } from "../data/colorTarot";

interface ColorPickerProps {
  count: number;
  selected: string[];
  locked: boolean;
  onCount: (count: number) => void;
  onToggle: (colorId: string) => void;
}

/** The counselor taps the color(s) the client's card showed; the deck's keywords appear below. */
export function ColorPicker({ count, selected, locked, onCount, onToggle }: ColorPickerProps) {
  return (
    <>
      <div className="call-extra-flow__count">
        <span>색 수</span>
        <div className="call-chips" role="group" aria-label="컬러타로 색 수">
          {[1, 2].map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={count === n}
              className={`call-chip${count === n ? " call-chip--on" : ""}`}
              onClick={() => onCount(n)}
              disabled={locked}
            >
              {n}개
            </button>
          ))}
        </div>
      </div>
      <ul className="color-grid" aria-label="21색">
        {COLOR_CARDS.map((color) => {
          const on = selected.includes(color.id);
          return (
            <li key={color.id}>
              <button
                type="button"
                data-color-id={color.id}
                aria-pressed={on}
                className={`color-grid__item${on ? " color-grid__item--on" : ""}`}
                onClick={() => onToggle(color.id)}
                disabled={locked}
              >
                <span className="color-grid__swatch" style={{ background: color.swatch }} />
                <span className="color-grid__name">{color.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {selected.map((id) => {
        const color = COLOR_CARDS_BY_ID[id];
        return (
          color && (
            <p key={id} className="color-info">
              <strong>{color.name}</strong> · {color.keywords}
              <br />
              상담 질문 예: {color.question}
            </p>
          )
        );
      })}
    </>
  );
}
