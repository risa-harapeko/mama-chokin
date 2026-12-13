import PigBank from "@/components/PigBank";

/** 今週の貯金箱。note は枚数の下に添える言葉 */
export default function PigCard({
  count,
  note,
}: {
  count: number;
  note?: string;
}) {
  return (
    <section
      aria-label="今週の貯金箱"
      className="mt-4 flex items-center gap-2 rounded-2xl border border-line bg-white p-4"
    >
      <PigBank count={count} className="h-auto w-3/5 shrink-0" />
      <div className="min-w-0 flex-1 text-center">
        <p className="text-sm">今週</p>
        <p className="font-bold">
          <span className="text-5xl">{count}</span>
          <span className="ml-1">枚</span>
        </p>
        {note && <p className="text-sm text-sub">{note}</p>}
      </div>
    </section>
  );
}
