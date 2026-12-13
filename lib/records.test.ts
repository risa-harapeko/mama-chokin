import { describe, expect, it } from "vitest";
import {
  addRecord,
  groupByDay,
  removeRecord,
  todayRecords,
  weekRecords,
} from "./records";
import type { Button, DoneRecord } from "./types";

// 2026-12-14 は月曜日
const at = (day: number, hour: number, minute = 0) =>
  new Date(2026, 11, day, hour, minute);

const study: Button = { id: "b1", name: "講座を15分", category: "study" };

const record = (
  id: string,
  date: Date,
  category: DoneRecord["category"] = "study",
  name = "講座を15分",
): DoneRecord => ({ id, at: date.getTime(), name, category });

const ids = (records: DoneRecord[]) => records.map((r) => r.id);

describe("記録を追加する", () => {
  it("その時の名前と分類、日時を写す", () => {
    const [added] = addRecord([], study, at(14, 21, 58), "r1");
    expect(added).toEqual({
      id: "r1",
      at: at(14, 21, 58).getTime(),
      name: "講座を15分",
      category: "study",
    });
  });

  it("同じボタンを2回押すと2件になる", () => {
    const once = addRecord([], study, at(14, 10), "r1");
    const twice = addRecord(once, study, at(14, 10), "r2");
    expect(ids(twice)).toEqual(["r1", "r2"]);
    expect(once).toHaveLength(1);
  });
});

describe("記録を削除する", () => {
  it("指定した1件だけ消える", () => {
    const records = [record("r1", at(14, 10)), record("r2", at(14, 10))];
    expect(ids(removeRecord(records, "r1"))).toEqual(["r2"]);
    expect(records).toHaveLength(2);
  });
});

describe("今日の一覧", () => {
  const records = [
    record("before", at(14, 3, 59)),
    record("start", at(14, 4, 0)),
    record("night", at(14, 21, 40)),
    record("midnight", at(15, 1, 0)),
  ];

  it("4:00 からを今日として、新しい順に並べる", () => {
    expect(ids(todayRecords(records, at(14, 22)))).toEqual([
      "midnight",
      "night",
      "start",
    ]);
  });

  it("3:59 の時点では、前の日の記録が今日の一覧に出る", () => {
    expect(ids(todayRecords(records, at(14, 3, 59)))).toEqual(["before"]);
  });
});

describe("今週の記録", () => {
  const records = [
    record("last-week", at(14, 3, 59)),
    record("monday", at(14, 4, 0)),
    record("sunday", at(21, 3, 59)),
    record("next-week", at(21, 4, 0)),
  ];

  it("月曜 4:00 から翌週の月曜 3:59 まで", () => {
    expect(ids(weekRecords(records, at(16, 12)))).toEqual(["monday", "sunday"]);
  });

  it("月曜 3:59 の時点では、まだ前の週", () => {
    expect(ids(weekRecords(records, at(14, 3, 59)))).toEqual(["last-week"]);
  });
});

describe("日ごとのまとめ", () => {
  it("日付の新しい順で、記録のある日だけを出す", () => {
    const groups = groupByDay([
      record("r1", at(7, 10)),
      record("r2", at(13, 10)),
      record("r3", at(9, 10)),
    ]);
    expect(groups.map((g) => g.day)).toEqual([
      "2026-12-13",
      "2026-12-09",
      "2026-12-07",
    ]);
  });

  it("3:59 までの記録は前の日にまとめる", () => {
    const groups = groupByDay([
      record("r1", at(13, 22)),
      record("r2", at(14, 3, 59)),
    ]);
    expect(groups).toEqual([
      {
        day: "2026-12-13",
        items: [{ name: "講座を15分", category: "study", count: 2 }],
      },
    ]);
  });

  it("同じ名前と分類はまとめ、分類が違えば分ける", () => {
    const [group] = groupByDay([
      record("r1", at(14, 9), "study", "読んだ"),
      record("r2", at(14, 10), "parenting", "読んだ"),
      record("r3", at(14, 11), "study", "読んだ"),
    ]);
    expect(group.items).toEqual([
      { name: "読んだ", category: "study", count: 2 },
      { name: "読んだ", category: "parenting", count: 1 },
    ]);
  });

  it("分類順（学び・副業・子育て）、同じ分類は先に記録した順", () => {
    const [group] = groupByDay([
      record("r1", at(14, 12), "parenting", "声をかけた"),
      record("r2", at(14, 11), "study", "あと"),
      record("r3", at(14, 10), "side", "発信"),
      record("r4", at(14, 9), "study", "さき"),
    ]);
    expect(group.items.map((i) => i.name)).toEqual([
      "さき",
      "あと",
      "発信",
      "声をかけた",
    ]);
  });

  it("記録が0件なら空", () => {
    expect(groupByDay([])).toEqual([]);
  });
});
