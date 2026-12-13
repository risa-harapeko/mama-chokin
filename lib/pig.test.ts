import { describe, expect, it } from "vitest";
import { coinPositions, MAX_COINS_IN_PIG } from "./pig";

const sorted = (coins: { x: number; y: number }[]) =>
  coins.map(({ x, y }) => `${x},${y}`).sort();

describe("貯金箱のコインの位置", () => {
  it.each([
    [0, 0],
    [1, 1],
    [8, 8],
    [20, 20],
    [21, 20],
    [25, 20],
  ])("%i枚なら、絵には%i個", (count, coins) => {
    expect(coinPositions(count)).toHaveLength(coins);
  });

  it("絵に出すのは20枚まで", () => {
    expect(MAX_COINS_IN_PIG).toBe(20);
  });

  it("8枚は docs/pig-sample.svg と同じ位置", () => {
    expect(sorted(coinPositions(8))).toEqual(
      sorted([
        ...[67, 81, 95, 109].map((x) => ({ x, y: 119 })),
        ...[67.8, 81.3, 94.8, 108.3].map((x) => ({ x, y: 109.5 })),
      ]),
    );
  });

  it("下の段から4枚ずつ積み、5段で20枚", () => {
    const ys = coinPositions(20).map((coin) => coin.y);
    expect(ys).toEqual(
      [119, 109.5, 100, 90.5, 81].flatMap((y) => [y, y, y, y]),
    );
  });

  it("位置は重ならない", () => {
    expect(new Set(sorted(coinPositions(20))).size).toBe(20);
  });
});
