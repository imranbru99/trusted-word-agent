function escapeCell(value: string) {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function wordsCsv(rows: { dayKey: string; word: string }[]) {
  const lines = ["date,word"];
  for (const row of rows) {
    lines.push(`${escapeCell(row.dayKey)},${escapeCell(row.word)}`);
  }
  return `${lines.join("\r\n")}\r\n`;
}
