/** Reads a newline-delimited JSON body, handing over each value as soon as its line is complete. */
export async function readLines<T>(body: ReadableStream<Uint8Array>, onValue: (value: T) => void | Promise<void>): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffered = "";
  for (;;) {
    const { done, value } = await reader.read();
    buffered += done ? decoder.decode() : decoder.decode(value, { stream: true });
    const lines = buffered.split("\n");
    buffered = done ? "" : (lines.pop() ?? "");
    for (const line of lines) if (line.trim()) await onValue(JSON.parse(line) as T);
    if (done) return;
  }
}
