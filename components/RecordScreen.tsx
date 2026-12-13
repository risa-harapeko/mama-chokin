"use client";

import Link from "next/link";
import CategoryBadge from "@/components/CategoryBadge";
import PigCard from "@/components/PigCard";
import StorageNotice from "@/components/StorageNotice";
import { createId, groupByCategory } from "@/lib/buttons";
import { dateOfKey, formatTime } from "@/lib/date";
import {
  addRecord,
  removeRecord,
  todayRecords,
  weekRecords,
} from "@/lib/records";
import type { Button, Category, DoneRecord } from "@/lib/types";
import { updateAppData, useAppData, useToday } from "@/lib/useAppData";

// Tailwind が見つけられるように、クラス名はそのまま書く
const HEADING_COLORS: Record<Category, string> = {
  study: "text-study",
  side: "text-side",
  parenting: "text-parenting",
};
const BUTTON_COLORS: Record<Category, string> = {
  study: "border-study bg-study-bg text-study",
  side: "border-side bg-side-bg text-side",
  parenting: "border-parenting bg-parenting-bg text-parenting",
};

export default function RecordScreen() {
  const state = useAppData();
  const today = useToday();

  // 読み込みが終わるまでは、一覧も案内も出さない
  if (state.status !== "ok" || !today) return <StorageNotice state={state} />;

  const { buttons, records } = state.data;
  const now = dateOfKey(today);
  const todays = todayRecords(records, now);

  return (
    <>
      <StorageNotice state={state} />
      <PigCard
        count={weekRecords(records, now).length}
        note={`今日 ${todays.length}枚`}
      />
      <RecordButtons buttons={buttons} />
      <TodayList records={todays} />
      <p className="mt-8 text-xs text-sub">
        記録はこの端末だけに保存されます。ブラウザのデータ削除や機種変更で消えることがあります
      </p>
    </>
  );
}

function RecordButtons({ buttons }: { buttons: Button[] }) {
  if (buttons.length === 0) {
    return (
      <p className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm">
        ボタンがありません。
        {/* 文の中のリンクでも押しやすいように、上下に余白を足して高さ44pxにする */}
        <Link
          href="/buttons"
          className="-my-3 inline-block py-3 font-bold text-main underline"
        >
          「よくやること」
        </Link>
        で追加してください
      </p>
    );
  }

  const record = (button: Button) => {
    updateAppData((data) => ({
      ...data,
      records: addRecord(data.records, button, new Date(), createId()),
    }));
  };

  return groupByCategory(buttons).map((group) => (
    <section key={group.id} className="mt-4">
      <h2 className={`text-sm font-bold ${HEADING_COLORS[group.id]}`}>
        {group.label}
      </h2>
      {group.buttons.map((button) => (
        <button
          key={button.id}
          type="button"
          onClick={() => record(button)}
          className={`mt-1 min-h-14 w-full touch-manipulation rounded-2xl border-2 px-3 py-2 text-lg font-bold active:scale-[0.98] ${BUTTON_COLORS[button.category]}`}
        >
          {button.name}
        </button>
      ))}
    </section>
  ));
}

function TodayList({ records }: { records: DoneRecord[] }) {
  if (records.length === 0) return null;

  const remove = (id: string) => {
    updateAppData((data) => ({
      ...data,
      records: removeRecord(data.records, id),
    }));
  };

  return (
    <section className="mt-6">
      <h2 className="font-bold">今日の一覧</h2>
      <ul className="mt-1 divide-y divide-line rounded-2xl border border-line bg-white">
        {records.map((record) => {
          const time = formatTime(new Date(record.at));
          return (
            <li key={record.id} className="flex items-center gap-2 py-1 pr-1 pl-3">
              <CategoryBadge category={record.category} />
              <span className="min-w-0 flex-1 text-sm">{record.name}</span>
              <span className="shrink-0 text-xs text-sub">{time}</span>
              <button
                type="button"
                onClick={() => remove(record.id)}
                aria-label={`${record.name}（${time}）を削除`}
                className="min-h-11 min-w-11 shrink-0 text-sm text-sub underline"
              >
                削除
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
