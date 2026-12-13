import { dayKey, weekStartKey } from "./date";
import { CATEGORIES, type Button, type Category, type DoneRecord } from "./types";

export type DayGroup = {
  day: string;
  items: { name: string; category: Category; count: number }[];
};

export function addRecord(
  records: DoneRecord[],
  button: Button,
  now: Date,
  id: string,
): DoneRecord[] {
  const { name, category } = button;
  return [...records, { id, at: now.getTime(), name, category }];
}

export function removeRecord(records: DoneRecord[], id: string): DoneRecord[] {
  return records.filter((record) => record.id !== id);
}

const dayOf = (record: DoneRecord) => dayKey(new Date(record.at));

/** 今日の記録（新しい順） */
export function todayRecords(records: DoneRecord[], now: Date): DoneRecord[] {
  const today = dayKey(now);
  return records
    .filter((record) => dayOf(record) === today)
    .sort((a, b) => b.at - a.at);
}

export function weekRecords(records: DoneRecord[], now: Date): DoneRecord[] {
  const week = weekStartKey(dayKey(now));
  return records.filter((record) => weekStartKey(dayOf(record)) === week);
}

const categoryOrder = (category: Category) =>
  CATEGORIES.findIndex((c) => c.id === category);

/** 日ごとのまとめ。日付は新しい順、日の中は分類順で、同じ分類は先に記録した順 */
export function groupByDay(records: DoneRecord[]): DayGroup[] {
  const groups = new Map<string, DayGroup["items"]>();

  for (const record of [...records].sort((a, b) => a.at - b.at)) {
    const day = dayOf(record);
    const items = groups.get(day) ?? [];
    groups.set(day, items);

    const same = items.find(
      (item) => item.name === record.name && item.category === record.category,
    );
    if (same) same.count += 1;
    else items.push({ name: record.name, category: record.category, count: 1 });
  }

  return [...groups]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([day, items]) => ({
      day,
      items: items.sort(
        (a, b) => categoryOrder(a.category) - categoryOrder(b.category),
      ),
    }));
}
