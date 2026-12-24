/** Reads a Messages API stream, reporting the text as it grows. */
export async function readTextStream(
  res: Response,
  onText: (textSoFar: string) => void,
): Promise<{ text: string; stopReason?: string }> {
  if (!res.body) throw new Error("응답을 읽지 못했습니다.");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let stopReason: string | undefined;
  let finished = false;

  function handle(line: string) {
    if (!line.startsWith("data:")) return;
    const event = JSON.parse(line.slice(5)) as {
      type: string;
      delta?: { type?: string; text?: string; stop_reason?: string };
      error?: { message?: string };
    };
    if (event.type === "error") throw new Error(`요청 실패: ${event.error?.message ?? "알 수 없는 오류"}`);
    if (event.type === "content_block_delta" && event.delta?.type === "text_delta") {
      text += event.delta.text ?? "";
      onText(text);
    }
    if (event.type === "message_delta") stopReason = event.delta?.stop_reason ?? stopReason;
    if (event.type === "message_stop") finished = true;
  }

  for (;;) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const lines = buffer.split("\n");
    buffer = done ? "" : (lines.pop() ?? "");
    lines.forEach(handle);
    if (done) break;
  }

  // A dropped connection must not pass for a complete reply.
  if (!finished) throw new Error("답변을 받는 중에 연결이 끊겼어요. 다시 시도해주세요.");
  return { text, stopReason };
}
