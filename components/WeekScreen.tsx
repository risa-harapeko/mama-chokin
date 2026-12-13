"use client";

import CategoryBadge from "@/components/CategoryBadge";
import PigCard from "@/components/PigCard";
import StorageNotice from "@/components/StorageNotice";
import {
  dateOfKey,
  formatDayLabel,
  formatWeekRange,
  weekStartKey,
} from "@/lib/date";
import { groupByDay, weekRecords, type DayGroup } from "@/lib/records";
import { useAppData, useToday } from "@/lib/useAppData";

export default function WeekScreen() {
  const state = useAppData();
  const today = useToday();

  // 読み込みが終わるまでは、期間も0枚も空の案内も出さない
  if (state.status !== "ok" || !today) return <StorageNotice state={state} />;

  const records = weekRecords(state.data.records, dateOfKey(today));

  return (
    <>
      <p className="mt-1 text-sm text-sub">
        {formatWeekRange(weekStartKey(today))}
      </p>
      <StorageNotice state={state} />
      <PigCard
        count={records.length}
        note={records.length > 0 ? "貯まりました" : undefined}
      />
      {records.length === 0 ? (
        <p className="mt-6 text-center text-sm">
          まだコインはありません。ここから始まります
        </p>
      ) : (
        groupByDay(records).map((group) => (
          <DayCard key={group.day} group={group} />
        ))
      )}
    </>
  );
}

function DayCard({ group }: { group: DayGroup }) {
  return (
    <section className="mt-4 rounded-2xl border border-line bg-white p-4">
      <h2 className="font-bold">{formatDayLabel(group.day)}</h2>
      <ul className="mt-1">
        {group.items.map((item) => (
          <li
            key={`${item.category}-${item.name}`}
            className="mt-2 flex items-center gap-3"
          >
            <CategoryBadge category={item.category} />
            <span className="min-w-0 flex-1 text-sm">
              {item.name}
              {item.count > 1 && ` ×${item.count}`}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
