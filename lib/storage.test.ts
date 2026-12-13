import { describe, expect, it } from "vitest";
import { removeButton, SEED_BUTTONS } from "./buttons";
import {
  afterLoad,
  afterSave,
  loadData,
  parseData,
  STORAGE_KEY,
  updateData,
} from "./storage";
import type { AppData } from "./types";

function fakeStorage(initial: string | null = null) {
  let value = initial;
  return {
    getItem: (key: string) => (key === STORAGE_KEY ? value : null),
    setItem: (key: string, next: string) => {
      if (key === STORAGE_KEY) value = next;
    },
    raw: () => value,
  };
}

const fail = () => {
  throw new Error("使えません");
};

const data: AppData = {
  version: 1,
  buttons: [{ id: "b1", name: "読書", category: "study" }],
  records: [{ id: "r1", at: 1000, name: "読書", category: "study" }],
};

const seeded: AppData = { version: 1, buttons: SEED_BUTTONS, records: [] };

describe("保存されている文字を読む", () => {
  it("まだ無い場合は empty", () => {
    expect(parseData(null)).toEqual({ status: "empty" });
  });

  it("正しい形なら ok", () => {
    expect(parseData(JSON.stringify(data))).toEqual({ status: "ok", data });
  });

  const broken = (change: object) => JSON.stringify({ ...data, ...change });

  it.each([
    ["空の文字", ""],
    ["途中で切れた JSON", '{"version":1,'],
    ["null", "null"],
    ["配列", "[]"],
    ["版が違う", broken({ version: 2 })],
    ["ボタンが無い", broken({ buttons: undefined })],
    ["記録が配列でない", broken({ records: {} })],
    ["ボタンの分類が違う", broken({ buttons: [{ ...data.buttons[0], category: "x" }] })],
    ["ボタンの名前が数値", broken({ buttons: [{ ...data.buttons[0], name: 1 }] })],
    ["記録の日時が文字", broken({ records: [{ ...data.records[0], at: "1000" }] })],
    ["記録の日時が日付にできない数", broken({ records: [{ ...data.records[0], at: 1e20 }] })],
    ["記録に id が無い", broken({ records: [{ ...data.records[0], id: undefined }] })],
    ["記録が null", broken({ records: [null] })],
  ])("%s は corrupt", (_label, raw) => {
    expect(parseData(raw)).toEqual({ status: "corrupt" });
  });
});

describe("最初の読み込み", () => {
  it("初回は見本を入れて保存する", () => {
    const storage = fakeStorage();
    expect(loadData(storage)).toEqual({ status: "ok", data: seeded });
    expect(parseData(storage.raw())).toEqual({ status: "ok", data: seeded });
  });

  it("保存データがあればそのまま読む", () => {
    const storage = fakeStorage(JSON.stringify(data));
    expect(loadData(storage)).toEqual({ status: "ok", data });
  });

  it("壊れている場合は、元の文字を変えない", () => {
    const storage = fakeStorage("{こわれた");
    expect(loadData(storage)).toEqual({ status: "corrupt" });
    expect(storage.raw()).toBe("{こわれた");
  });

  it("読み込めない場合は unavailable", () => {
    const storage = { getItem: fail, setItem: fail };
    expect(loadData(storage)).toEqual({ status: "unavailable" });
  });

  it("初回の保存ができない場合は unavailable", () => {
    const storage = { getItem: () => null, setItem: fail };
    expect(loadData(storage)).toEqual({ status: "unavailable" });
  });

  it("全部削除した後に読み直しても、見本は戻らない", () => {
    const storage = fakeStorage();
    loadData(storage);
    updateData(storage, (current) => ({
      ...current,
      buttons: SEED_BUTTONS.reduce((rest, b) => removeButton(rest, b.id), current.buttons),
    }));
    expect(loadData(storage)).toEqual({
      status: "ok",
      data: { version: 1, buttons: [], records: [] },
    });
  });
});

describe("画面に出す状態", () => {
  const shown = { status: "ok", data, saveFailed: false } as const;
  const failed = { status: "ok", data, saveFailed: true } as const;
  const newer: AppData = { ...data, records: [] };

  it("読み込めた場合はそのまま出す", () => {
    expect(afterLoad({ status: "loading" }, { status: "ok", data })).toEqual(shown);
  });

  it("保存に成功したら、新しい中身にして失敗の表示を消す", () => {
    expect(afterSave(failed, { status: "ok", data: newer })).toEqual({
      status: "ok",
      data: newer,
      saveFailed: false,
    });
  });

  it("保存に失敗したら、前の中身のまま失敗を知らせる", () => {
    expect(afterSave(shown, { status: "unavailable" })).toEqual(failed);
  });

  it("読み直せただけでは、失敗の表示を消さない", () => {
    expect(afterLoad(failed, { status: "ok", data: newer })).toEqual({
      status: "ok",
      data: newer,
      saveFailed: true,
    });
  });

  it("最初から読めない場合は unavailable", () => {
    expect(afterLoad({ status: "loading" }, { status: "unavailable" })).toEqual({
      status: "unavailable",
    });
  });

  it("壊れていた場合は、前の中身を出さない", () => {
    expect(afterSave(shown, { status: "corrupt" })).toEqual({ status: "corrupt" });
    expect(afterLoad(shown, { status: "corrupt" })).toEqual({ status: "corrupt" });
  });
});

describe("書き込み", () => {
  const addOne = (current: AppData): AppData => ({
    ...current,
    records: [...current.records, { ...data.records[0], id: "r2" }],
  });

  it("最新の中身を読み直してから変える", () => {
    const storage = fakeStorage(JSON.stringify(seeded));
    // 別のタブが書き換えた想定
    storage.setItem(STORAGE_KEY, JSON.stringify(data));

    const result = updateData(storage, addOne);
    expect(result.status === "ok" && result.data.records.map((r) => r.id)).toEqual([
      "r1",
      "r2",
    ]);
    expect(parseData(storage.raw())).toEqual(result);
  });

  it("壊れている場合は書き込まない", () => {
    const storage = fakeStorage("{こわれた");
    expect(updateData(storage, addOne)).toEqual({ status: "corrupt" });
    expect(storage.raw()).toBe("{こわれた");
  });

  it("保存に失敗したら unavailable で、前のデータのまま", () => {
    const before = JSON.stringify(data);
    const storage = { getItem: () => before, setItem: fail };
    expect(updateData(storage, addOne)).toEqual({ status: "unavailable" });
    expect(storage.getItem()).toBe(before);
  });

  it("読み込めない場合は unavailable", () => {
    const storage = { getItem: fail, setItem: fail };
    expect(updateData(storage, addOne)).toEqual({ status: "unavailable" });
  });

  it("途中で保存データが消えていた場合は、見本を土台にする", () => {
    const storage = fakeStorage();
    const result = updateData(storage, addOne);
    expect(result.status === "ok" && result.data.buttons).toEqual(SEED_BUTTONS);
  });
});
