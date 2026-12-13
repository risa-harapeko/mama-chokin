import type { ViewState } from "@/lib/storage";

function message(state: ViewState): string | null {
  switch (state.status) {
    case "corrupt":
      return "保存されているデータが壊れているため、表示できません。データは上書きしていません。";
    case "unavailable":
      return "このブラウザではデータを保存できないため、使えません。";
    case "ok":
      return state.saveFailed
        ? "保存できませんでした。今の操作は反映されていません。"
        : null;
    default:
      return null;
  }
}

export default function StorageNotice({ state }: { state: ViewState }) {
  const text = message(state);
  if (!text) return null;

  return (
    // 下のほうで操作していても見えるように、上に貼り付ける
    <p
      role="alert"
      className="sticky top-2 z-10 mt-4 rounded-xl border-2 border-side bg-side-bg p-3 text-sm font-bold text-side"
    >
      {text}
    </p>
  );
}
