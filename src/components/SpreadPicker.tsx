import { SPREADS, type SpreadTemplate } from "../data/spreads";

interface SpreadPickerProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Which spreads to offer; study mode uses the registered list. */
  spreads?: SpreadTemplate[];
}

export function SpreadPicker({ selectedId, onSelect, spreads = SPREADS }: SpreadPickerProps) {
  return (
    <div className="spread-picker">
      {spreads.map((spread) => (
        <button
          key={spread.id}
          type="button"
          className={`spread-picker__item${spread.id === selectedId ? " spread-picker__item--selected" : ""}`}
          onClick={() => onSelect(spread.id)}
        >
          <span className="spread-picker__name">{spread.name}</span>
          <span className="spread-picker__count">{spread.positions.length}장</span>
          <span className="spread-picker__summary">{spread.summary}</span>
        </button>
      ))}
    </div>
  );
}
