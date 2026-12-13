// localStorage の読み書き（requirements.md 6章）。
// 壊れている時や読めない時は、保存されている内容を上書きしない。

import { SEED_BUTTONS } from "./buttons";
import { CATEGORIES, type AppData, type Button, type DoneRecord } from "./types";

export const STORAGE_KEY = "dekita-chokinbako";

export type StorageLike = Pick<Storage, "getItem" | "setItem">;

export type ParseResult =
  | { status: "empty" }
  | { status: "ok"; data: AppData }
  | { status: "corrupt" };

export type LoadResult =
  | { status: "ok"; data: AppData }
  | { status: "corrupt" }
  | { status: "unavailable" };

/** 画面に出す状態。saveFailed は、直前の保存に失敗したこと */
export type ViewState =
  | { status: "loading" }
  | { status: "ok"; data: AppData; saveFailed: boolean }
  | { status: "corrupt" }
  | { status: "unavailable" };

/** 読み込んだ後の状態。読めただけでは、保存の失敗は消さない */
export function afterLoad(previous: ViewState, result: LoadResult): ViewState {
  if (result.status !== "ok") return result;
  const saveFailed = previous.status === "ok" && previous.saveFailed;
  return { ...result, saveFailed };
}

/** 保存した後の状態。失敗した時は前の中身を出し続ける（枚数を増やさない） */
export function afterSave(previous: ViewState, result: LoadResult): ViewState {
  if (result.status === "ok") return { ...result, saveFailed: false };
  if (result.status === "unavailable" && previous.status === "ok") {
    return { ...previous, saveFailed: true };
  }
  return result;
}

const isObject =(value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

// ボタンと記録に共通する項目
const hasNameAndCategory = (value: Record<string, unknown>) =>
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  CATEGORIES.some((c) => c.id === value.category);

const isButton = (value: unknown): value is Button =>
  isObject(value) && hasNameAndCategory(value);

const isRecord = (value: unknown): value is DoneRecord =>
  isObject(value) &&
  hasNameAndCategory(value) &&
  typeof value.at === "number" &&
  !Number.isNaN(new Date(value.at).getTime());

const isAppData = (value: unknown): value is AppData =>
  isObject(value) &&
  value.version === 1 &&
  Array.isArray(value.buttons) &&
  value.buttons.every(isButton) &&
  Array.isArray(value.records) &&
  value.records.every(isRecord);

export function parseData(raw: string | null): ParseResult {
  if (raw === null) return { status: "empty" };
  try {
    const value: unknown = JSON.parse(raw);
    return isAppData(value)
      ? { status: "ok", data: value }
      : { status: "corrupt" };
  } catch {
    return { status: "corrupt" };
  }
}

const initialData = (): AppData => ({
  version: 1,
  buttons: SEED_BUTTONS,
  records: [],
});

function save(storage: StorageLike, data: AppData): LoadResult {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return { status: "ok", data };
  } catch {
    return { status: "unavailable" };
  }
}

function read(storage: StorageLike): ParseResult | { status: "unavailable" } {
  try {
    return parseData(storage.getItem(STORAGE_KEY));
  } catch {
    return { status: "unavailable" };
  }
}

/** 読み込む。保存データがまだ無い初回だけ、見本を入れて保存する */
export function loadData(storage: StorageLike): LoadResult {
  const result = read(storage);
  return result.status === "empty" ? save(storage, initialData()) : result;
}

/** 最新の中身を読み直してから変えて、保存する（別のタブの記録を消さないため） */
export function updateData(
  storage: StorageLike,
  change: (data: AppData) => AppData,
): LoadResult {
  const result = read(storage);
  if (result.status === "corrupt" || result.status === "unavailable") {
    return result;
  }
  const current = result.status === "ok" ? result.data : initialData();
  return save(storage, change(current));
}
