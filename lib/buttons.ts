import { CATEGORIES, type Button, type Category } from "./types";

export const MAX_BUTTONS = 12;
export const MAX_NAME_LENGTH = 20;

/** 保存データがまだ無い初回だけ入れる見本 */
export const SEED_BUTTONS: Button[] = [
  { id: "seed-study", name: "講座を15分", category: "study" },
  { id: "seed-side", name: "発信を1つ", category: "side" },
  { id: "seed-parenting", name: "怒らず声をかけた", category: "parenting" },
];

export type AddButtonError = "empty" | "tooLong" | "duplicate" | "full";

/** 追加できない時に表示する理由（requirements.md 4.3） */
export const ADD_BUTTON_ERROR_MESSAGES: Record<AddButtonError, string> = {
  empty: "名前を入力してください",
  tooLong: `${MAX_NAME_LENGTH}文字までです`,
  duplicate: "同じ分類に同じ名前があります",
  full: `ボタンは${MAX_BUTTONS}個までです`,
};

export type AddButtonResult =
  | { ok: true; buttons: Button[] }
  | { ok: false; error: AddButtonError };

// crypto.randomUUID は http で開いたスマホでは使えないため、時刻と乱数で作る
export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function addButton(
  buttons: Button[],
  category: Category,
  input: string,
  id: string,
): AddButtonResult {
  const name = input.trim();
  const fail = (error: AddButtonError) => ({ ok: false, error }) as const;

  if (name === "") return fail("empty");
  // 絵文字も1文字と数えられるように、length ではなく [...name] を使う
  if ([...name].length > MAX_NAME_LENGTH) return fail("tooLong");
  if (buttons.some((b) => b.category === category && b.name === name)) {
    return fail("duplicate");
  }
  if (buttons.length >= MAX_BUTTONS) return fail("full");

  return { ok: true, buttons: [...buttons, { id, name, category }] };
}

/** 分類ごとのまとまり。ボタンが0個の分類は入れない。中は登録順 */
export function groupByCategory(buttons: Button[]) {
  return CATEGORIES.map(({ id, label }) => ({
    id,
    label,
    buttons: buttons.filter((button) => button.category === id),
  })).filter((group) => group.buttons.length > 0);
}

/** 分類順に並べる。同じ分類の中は登録順のまま */
export function sortByCategory(buttons: Button[]): Button[] {
  return groupByCategory(buttons).flatMap((group) => group.buttons);
}

export function removeButton(buttons: Button[], id: string): Button[] {
  return buttons.filter((button) => button.id !== id);
}
