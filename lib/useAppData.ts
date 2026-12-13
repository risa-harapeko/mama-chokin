"use client";

// 画面と localStorage をつなぐ。判断は storage.ts に任せる
import { useSyncExternalStore } from "react";
import { dayKey } from "./date";
import {
  afterLoad,
  afterSave,
  loadData,
  updateData,
  type StorageLike,
  type ViewState,
} from "./storage";
import type { AppData } from "./types";

// window.localStorage は、触るだけで例外になることがあるので、使う時に取り出す
const browserStorage: StorageLike = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

const LOADING: ViewState = { status: "loading" };
let view: ViewState = LOADING;
const listeners = new Set<() => void>();

function publish(next: ViewState) {
  view = next;
  listeners.forEach((listener) => listener());
}

function reload() {
  publish(afterLoad(view, loadData(browserStorage)));
}

// 画面に戻った時と、別のタブで変わった時に読み直す
const WINDOW_EVENTS = ["focus", "pageshow", "storage"] as const;

function subscribe(listener: () => void) {
  listeners.add(listener);
  WINDOW_EVENTS.forEach((type) => window.addEventListener(type, reload));
  document.addEventListener("visibilitychange", reload);
  reload();

  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    WINDOW_EVENTS.forEach((type) => window.removeEventListener(type, reload));
    document.removeEventListener("visibilitychange", reload);
  };
}

export function updateAppData(change: (data: AppData) => AppData) {
  const result = updateData(browserStorage, change);
  publish(afterSave(view, result));
  return result;
}

/** 今日（4時区切り）。操作した時と画面に戻った時に判定し直す。タイマーは使わない */
export function useToday(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => dayKey(new Date()),
    () => null,
  );
}

export function useAppData(): ViewState {
  return useSyncExternalStore(
    subscribe,
    () => view,
    () => LOADING,
  );
}
