import { coinPositions } from "@/lib/pig";

// docs/pig-sample.svg をもとにした絵
export default function PigBank({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  // 下の段が手前に重なるように、上の段から描く
  const coins = coinPositions(count).toReversed();

  return (
    <svg
      viewBox="0 0 200 150"
      role="img"
      aria-label={`今週のコイン${count}枚が入った陶器のぶたの貯金箱`}
      className={className}
    >
      <g
        stroke="#7A5445"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M44 122v18q0 7 9 7t9-7v-18" fill="#F09FAC" />
        <path d="M66 122v18q0 7 9 7t9-7v-18" fill="#F09FAC" />
        <path d="M108 122v18q0 7 9 7t9-7v-18" fill="#F09FAC" />
        <path d="M130 122v18q0 7 9 7t9-7v-18" fill="#F09FAC" />
        <path d="M29 80c-12 2-20-6-15-13s15-2 10 5-13 4-18-2" fill="none" />
      </g>

      {/* 投入口のコインは飾り */}
      <ellipse cx="88" cy="24" rx="14" ry="14" fill="#FFD454" stroke="#7A5445" strokeWidth="1.4" />
      <ellipse cx="88" cy="24" rx="7.7" ry="7.7" fill="none" stroke="#FFF3C4" strokeWidth="1.3" />

      <path
        d="M96 32c41 0 72 22 72 52s-31 52-72 52-70-22-70-52 29-52 70-52z"
        fill="#F8B9C1"
        stroke="#7A5445"
        strokeWidth="2.6"
      />
      <path
        d="M33 101c10 22 34 33 63 33 33 0 60-14 69-36-12 16-37 25-67 25-28 0-51-8-65-22z"
        fill="#EC9AA8"
      />
      <g
        stroke="#7A5445"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M122 40c5-17 17-27 27-26 6 9 6 25-1 39" fill="#F09FAC" />
        <rect x="158" y="71" width="27" height="34" rx="12" fill="#F6ABB5" />
        <path d="M169 83v8M177 83v8" fill="none" />
      </g>
      <circle cx="144" cy="64" r="5" fill="#7A5445" />
      <circle cx="145.6" cy="62.4" r="1.7" fill="#fff" />
      <ellipse cx="146" cy="84" rx="8" ry="5" fill="#EE7F92" opacity=".6" />

      <g transform="translate(88 119) scale(1.25) translate(-88 -119)">
        {coins.map(({ x, y }) => (
          <g key={`${x}-${y}`}>
            <ellipse cx={x} cy={y} rx="7.5" ry="5.8" fill="#FFD454" stroke="#7A5445" strokeWidth="1.4" />
            <ellipse cx={x} cy={y} rx="4.1" ry="3.2" fill="none" stroke="#FFF3C4" strokeWidth="1.3" />
          </g>
        ))}
      </g>

      <g fill="none" stroke="#fff" strokeLinecap="round">
        <path d="M36 70q8-20 30-28" strokeWidth="7" />
        <path d="M33 82v1" strokeWidth="7" />
        <path d="M110 40q20 4 33 14" strokeWidth="4" opacity=".85" />
        <path d="M164 78q4-4 10-3" strokeWidth="3.5" />
      </g>
      <rect x="72" y="35" width="32" height="6" rx="3" fill="#7A5445" />
    </svg>
  );
}
