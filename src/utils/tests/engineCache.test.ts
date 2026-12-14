import { expect, test } from "vitest";
import { createEngineCacheKey } from "../engineCache";

const fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

test("preserves the trailing separator for an empty move sequence", () => {
    expect(createEngineCacheKey(fen, [])).toBe(`${fen}:`);
});

test("includes a single move without a comma", () => {
    expect(createEngineCacheKey(fen, ["e2e4"])).toBe(`${fen}:e2e4`);
});

test("preserves move order and comma separation", () => {
    expect(createEngineCacheKey(fen, ["e2e4", "e7e5", "g1f3"]))
        .toBe(`${fen}:e2e4,e7e5,g1f3`);
});

test("preserves an alternative FEN with no moves", () => {
    const threatFen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1";
    expect(createEngineCacheKey(threatFen, [])).toBe(`${threatFen}:`);
});
