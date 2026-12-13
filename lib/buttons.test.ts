import { describe, expect, it } from "vitest";
import {
  ADD_BUTTON_ERROR_MESSAGES,
  addButton,
  createId,
  groupByCategory,
  removeButton,
  SEED_BUTTONS,
  sortByCategory,
} from "./buttons";
import { addRecord } from "./records";
import type { Button } from "./types";

const button = (id: string, name: string): Button => ({
  id,
  name,
  category: "study",
});

const many = (count: number) =>
  Array.from({ length: count }, (_, i) => button(`b${i}`, `ボタン${i}`));

describe("見本ボタン", () => {
  it("分類ごとに1つずつ、3つある", () => {
    expect(SEED_BUTTONS.map((b) => [b.category, b.name])).toEqual([
      ["study", "講座を15分"],
      ["side", "発信を1つ"],
      ["parenting", "怒らず声をかけた"],
    ]);
    expect(new Set(SEED_BUTTONS.map((b) => b.id)).size).toBe(3);
  });
});

describe("ボタンを追加する", () => {
  it("末尾に足し、元の一覧は変えない", () => {
    const before = [button("b1", "読書")];
    const result = addButton(before, "side", "発信", "b2");
    expect(result).toEqual({
      ok: true,
      buttons: [before[0], { id: "b2", name: "発信", category: "side" }],
    });
    expect(before).toHaveLength(1);
  });

  it("前後の空白（全角も）を除く", () => {
    const result = addButton([], "study", "　 読書 　", "b1");
    expect(result.ok && result.buttons[0].name).toBe("読書");
  });

  it.each(["", "   ", "　　"])("空白だけの名前 %j は追加できない", (name) => {
    expect(addButton([], "study", name, "b1")).toEqual({
      ok: false,
      error: "empty",
    });
  });

  it.each([
    ["1文字", "あ"],
    ["20文字", "あ".repeat(20)],
    ["絵文字20個", "📚".repeat(20)],
    ["前後の空白を除くと20文字", ` ${"あ".repeat(20)} `],
  ])("%s は追加できる", (_label, name) => {
    expect(addButton([], "study", name, "b1").ok).toBe(true);
  });

  it("21文字は追加できない", () => {
    expect(addButton([], "study", "あ".repeat(21), "b1")).toEqual({
      ok: false,
      error: "tooLong",
    });
  });

  it("同じ分類に同じ名前は追加できない（空白を除いて比べる）", () => {
    expect(addButton([button("b1", "読書")], "study", " 読書 ", "b2")).toEqual({
      ok: false,
      error: "duplicate",
    });
  });

  it("分類が違えば同じ名前を追加できる", () => {
    expect(addButton([button("b1", "読書")], "side", "読書", "b2").ok).toBe(true);
  });

  it("12個目は追加できる", () => {
    const result = addButton(many(11), "study", "12個目", "new");
    expect(result.ok && result.buttons).toHaveLength(12);
  });

  it("13個目は追加できない", () => {
    expect(addButton(many(12), "study", "13個目", "new")).toEqual({
      ok: false,
      error: "full",
    });
  });
});

describe("ボタンを削除する", () => {
  it("指定したボタンだけ消える", () => {
    expect(removeButton(many(3), "b1").map((b) => b.id)).toEqual(["b0", "b2"]);
  });

  it("削除しても過去の記録は変わらない", () => {
    const target = button("b1", "読書");
    const records = addRecord([], target, new Date(2026, 11, 14, 10), "r1");
    expect(removeButton([target], "b1")).toEqual([]);
    expect(records[0].name).toBe("読書");
  });
});

describe("追加できない時の理由", () => {
  it("要件定義書の4つの文言", () => {
    expect(ADD_BUTTON_ERROR_MESSAGES).toEqual({
      empty: "名前を入力してください",
      tooLong: "20文字までです",
      duplicate: "同じ分類に同じ名前があります",
      full: "ボタンは12個までです",
    });
  });
});

describe("一覧の並び順", () => {
  it("分類順（学び・副業・子育て）で、同じ分類は登録順。元の一覧は変えない", () => {
    const buttons: Button[] = [
      { id: "p", name: "子育て", category: "parenting" },
      { id: "s2", name: "あと", category: "study" },
      { id: "w", name: "副業", category: "side" },
      { id: "s1", name: "さき", category: "study" },
    ];
    expect(sortByCategory(buttons).map((b) => b.id)).toEqual(["s2", "s1", "w", "p"]);
    expect(buttons[0].id).toBe("p");
  });
});

describe("分類ごとのまとまり", () => {
  it("分類順に並べ、ボタンが0個の分類は出さない", () => {
    const groups = groupByCategory([
      { id: "p", name: "子育て", category: "parenting" },
      { id: "s", name: "学び", category: "study" },
    ]);
    expect(groups.map((g) => [g.label, g.buttons.map((b) => b.id)])).toEqual([
      ["学び", ["s"]],
      ["子育て", ["p"]],
    ]);
  });

  it("ボタンが無ければ空", () => {
    expect(groupByCategory([])).toEqual([]);
  });
});

describe("id", () => {
  it("続けて作っても重ならない", () => {
    const ids = Array.from({ length: 1000 }, createId);
    expect(new Set(ids).size).toBe(1000);
  });
});
