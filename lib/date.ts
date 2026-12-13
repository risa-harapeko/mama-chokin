// 日付のルール（requirements.md 5章）。端末の現地時刻を使う。
// 日は "YYYY-MM-DD" の文字（dayKey）で扱う。

const DAY_START_HOUR = 4;
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

const pad = (value: number) => String(value).padStart(2, "0");

function toKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** dayKey を日時に戻す。4時の区切りに掛からないように、正午にする */
export function dateOfKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function addDays(key: string, days: number): string {
  const date = dateOfKey(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
}

/** その日時が属する日。午前3:59までは前の日 */
export function dayKey(date: Date): string {
  const key = toKey(date);
  return date.getHours() < DAY_START_HOUR ? addDays(key, -1) : key;
}

/** その日が属する週の月曜日。dayKey() を通した日を渡す */
export function weekStartKey(key: string): string {
  const daysFromMonday = (dateOfKey(key).getDay() + 6) % 7;
  return addDays(key, -daysFromMonday);
}

/** 例：12/13（日） */
export function formatDayLabel(key: string): string {
  const date = dateOfKey(key);
  return `${date.getMonth() + 1}/${date.getDate()}（${WEEKDAYS[date.getDay()]}）`;
}

/** 例：7:50 */
export function formatTime(date: Date): string {
  return `${date.getHours()}:${pad(date.getMinutes())}`;
}

/** 例：12/7（月）〜 12/13（日） */
export function formatWeekRange(weekStart: string): string {
  return `${formatDayLabel(weekStart)}〜 ${formatDayLabel(addDays(weekStart, 6))}`;
}
