import { CATEGORIES, type Category } from "@/lib/types";

// Tailwind が見つけられるように、クラス名はそのまま書く
const COLORS: Record<Category, string> = {
  study: "bg-study-bg text-study",
  side: "bg-side-bg text-side",
  parenting: "bg-parenting-bg text-parenting",
};

export default function CategoryBadge({ category }: { category: Category }) {
  const label = CATEGORIES.find((c) => c.id === category)?.label;

  return (
    <span
      className={`inline-block w-16 shrink-0 rounded-full py-0.5 text-center text-xs font-bold ${COLORS[category]}`}
    >
      {label}
    </span>
  );
}
