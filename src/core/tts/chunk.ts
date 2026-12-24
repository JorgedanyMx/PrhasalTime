/** Divide textos largos para evitar que Chrome corte el audio. */
export function chunk(text: string, max = 120): string[] {
  const out: string[] = [];
  for (const part of text.split(/(?<=[.!?;:,])\s+/)) {
    let line = '';
    for (const word of part.split(/\s+/)) {
      if (line && line.length + word.length + 1 > max) { out.push(line); line = word; }
      else line = line ? `${line} ${word}` : word;
    }
    const last = out[out.length - 1];
    if (last && last.length + line.length + 1 <= max) out[out.length - 1] = `${last} ${line}`;
    else if (line) out.push(line);
  }
  return out;
}
