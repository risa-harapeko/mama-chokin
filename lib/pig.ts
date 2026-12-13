// 貯金箱の絵に積むコインの位置。座標は docs/pig-sample.svg の値

export const MAX_COINS_IN_PIG = 20;

const ROWS = 5;
const BOTTOM_Y = 119;
const ROW_GAP = 9.5;
// 段ごとに、横の位置を少しずらす
const EVEN_ROW_X = [67, 81, 95, 109];
const ODD_ROW_X = [67.8, 81.3, 94.8, 108.3];

const SLOTS = Array.from({ length: ROWS }, (_, row) =>
  (row % 2 === 0 ? EVEN_ROW_X : ODD_ROW_X).map((x) => ({
    x,
    y: BOTTOM_Y - ROW_GAP * row,
  })),
).flat();

/** 下の段の左から順に並ぶ */
export function coinPositions(count: number) {
  return SLOTS.slice(0, Math.min(count, MAX_COINS_IN_PIG));
}
