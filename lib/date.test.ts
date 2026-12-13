import { describe, expect, it } from "vitest";
import {
  dateOfKey,
  dayKey,
  formatDayLabel,
  formatTime,
  formatWeekRange,
  weekStartKey,
} from "./date";

// 2026-12-14 は月曜日
const at = (year: number, month: number, day: number, hour: number, minute = 0) =>
  new Date(year, month - 1, day, hour, minute);

describe("1日の区切り（午前4時）と週（月曜始まり）", () => {
  it.each([
    ["月曜 3:59 は前の週の日曜", at(2026, 12, 14, 3, 59), "2026-12-13", "2026-12-07"],
    ["月曜 4:00 は新しい週", at(2026, 12, 14, 4, 0), "2026-12-14", "2026-12-14"],
    ["月曜 3:00 は前の週の日曜", at(2026, 12, 14, 3, 0), "2026-12-13", "2026-12-07"],
    ["火曜 3:59 は月曜", at(2026, 12, 15, 3, 59), "2026-12-14", "2026-12-14"],
    ["火曜 4:00 は火曜", at(2026, 12, 15, 4, 0), "2026-12-15", "2026-12-14"],
    ["日曜 23:59", at(2026, 12, 20, 23, 59), "2026-12-20", "2026-12-14"],
    ["翌週月曜 0:00 はまだ日曜", at(2026, 12, 21, 0, 0), "2026-12-20", "2026-12-14"],
    ["元日 3:59 は大みそか", at(2027, 1, 1, 3, 59), "2026-12-31", "2026-12-28"],
    ["元日 4:00", at(2027, 1, 1, 4, 0), "2027-01-01", "2026-12-28"],
  ])("%s", (_name, date, day, week) => {
    expect(dayKey(date)).toBe(day);
    expect(weekStartKey(dayKey(date))).toBe(week);
  });

  it("渡した日時は書き換えない", () => {
    const date = at(2026, 12, 14, 3, 0);
    dayKey(date);
    expect(date).toEqual(at(2026, 12, 14, 3, 0));
  });
});

describe("表示用の文字", () => {
  it("日付は月/日（曜日）", () => {
    expect(formatDayLabel("2026-12-13")).toBe("12/13（日）");
    expect(formatDayLabel("2027-01-01")).toBe("1/1（金）");
  });

  it("時刻は時の0を埋めず、分は2けた", () => {
    expect(formatTime(at(2026, 12, 14, 7, 50))).toBe("7:50");
    expect(formatTime(at(2026, 12, 14, 21, 5))).toBe("21:05");
  });

  it("dayKey を日時に戻すと、同じ日になる", () => {
    for (const key of ["2026-12-13", "2026-12-14", "2027-01-01"]) {
      expect(dayKey(dateOfKey(key))).toBe(key);
    }
  });

  it.each([
    ["月曜 3:59 は前の週",at(2026, 12, 14, 3, 59), "12/7（月）〜 12/13（日）"],
    ["月曜 4:00 は新しい週", at(2026, 12, 14, 4, 0), "12/14（月）〜 12/20（日）"],
    ["年をまたぐ週", at(2027, 1, 1, 12, 0), "12/28（月）〜 1/3（日）"],
  ])("今週の期間：%s", (_name, date, label) => {
    expect(formatWeekRange(weekStartKey(dayKey(date)))).toBe(label);
  });
});
