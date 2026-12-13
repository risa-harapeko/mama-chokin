/** 分類。この並びが画面に出す順 */
export const CATEGORIES = [
  { id: "study", label: "学び" },
  { id: "side", label: "副業" },
  { id: "parenting", label: "子育て" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];

export type Button = {
  id: string;
  name: string;
  category: Category;
};

/** localStorage に保存する中身 */
export type AppData = {
  version: 1;
  buttons: Button[];
  records: DoneRecord[];
};

export type DoneRecord = {
  id: string;
  /** 記録した日時（ミリ秒） */
  at: number;
  /** その時の名前と分類。ボタンを削除しても表示できるように写しておく */
  name: string;
  category: Category;
};
