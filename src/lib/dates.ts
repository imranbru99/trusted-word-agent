export function dayKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDayKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return value;
}

export function formatDay(key: string) {
  const year = Number(key.slice(0, 4));
  const month = Number(key.slice(5, 7));
  const day = Number(key.slice(8, 10));
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function addDays(key: string, amount: number) {
  const year = Number(key.slice(0, 4));
  const month = Number(key.slice(5, 7));
  const day = Number(key.slice(8, 10));
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + amount);
  return dayKey(date);
}

export function recentDays(count: number, end = dayKey()) {
  const keys: string[] = [];
  for (let index = count - 1; index >= 0; index -= 1) keys.push(addDays(end, -index));
  return keys;
}

export type MonthCursor = { year: number; month: number };

export function currentMonth(): MonthCursor {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function parseMonth(value: string | undefined): MonthCursor | null {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return null;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7)) - 1;
  if (month < 0 || month > 11) return null;
  return { year, month };
}

export function monthKey(value: MonthCursor) {
  return `${value.year}-${String(value.month + 1).padStart(2, "0")}`;
}

export function shiftMonth(value: MonthCursor, delta: number): MonthCursor {
  const date = new Date(value.year, value.month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function monthLabel(value: MonthCursor) {
  return new Date(value.year, value.month, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function monthMatrix(value: MonthCursor) {
  const first = new Date(value.year, value.month, 1);
  const count = new Date(value.year, value.month + 1, 0).getDate();
  const cells: Array<string | null> = [];
  for (let index = 0; index < first.getDay(); index += 1) cells.push(null);
  for (let day = 1; day <= count; day += 1) cells.push(dayKey(new Date(value.year, value.month, day)));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
