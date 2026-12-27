import type { ReviewNote } from "../lib/types";
import { CopyButton } from "./ChatMessages";

/** Shown only when the background check found a sentence worth a second look. */
export function ReviewNotice({ notes }: { notes?: ReviewNote[] }) {
  if (!notes?.length) return null;
  return (
    <div className="review-notice no-print" role="status">
      {notes.map((note) => (
        <details key={note.sentence}>
          <summary>🔍 보내기 전에 다시 봐 주세요: {note.reason}</summary>
          <p>지금: {note.sentence}</p>
          {note.fixed && (
            <>
              <p>고친 문장: {note.fixed}</p>
              <CopyButton text={note.fixed} label="고친 문장 복사" />
            </>
          )}
        </details>
      ))}
    </div>
  );
}
