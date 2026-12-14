import { expect, test } from "vitest";
import { createGameHeaders } from "./gameHeaders";
import type { OpponentSettings } from "./OpponentForm";

const now = new Date("2026-12-12T23:45:06-08:00");

const state = {
    whitePlayer: "Backend White",
    blackPlayer: "Backend Black",
};

const human: OpponentSettings = {
    type: "human",
    name: "Configured human",
};

const engine: OpponentSettings = {
    type: "engine",
    go: { t: "Depth", c: 24 },
    engine: {
        type: "local",
        id: "test",
        name: "Configured engine",
        path: "engine",
        version: "1",
        elo: 2500,
    },
};

test("uses backend names, with UTC timestamps and the supplied orientation", () => {
    expect(createGameHeaders({ white: engine, black: human }, state, "black", now)).toStrictEqual({
        white: "Backend White",
        black: "Backend Black",
        event: "Player vs Engine",
        site: "En Croissant",
        date: "2026.12.13",
        time: "07:45:06",
        time_control: undefined,
        orientation: "black",
        white_elo: 2500,
    });
});

test("classifies both human and both engine games", () => {
    expect(createGameHeaders({ white: human, black: human }, state, "white", now).event).toBe(
        "Player Match",
    );

    expect(createGameHeaders({ white: engine, black: engine }, state, "white", now).event).toBe(
        "Engine Match",
    );
});

test("formats equal time controls as a shared PGN header", () => {
    const white = {
        ...human,
        timeControl: { seconds: 180_000, increment: 2_000 },
    };

    const black = {
        ...engine,
        timeControl: { seconds: 180_000, increment: 2_000 },
    };

    const result = createGameHeaders({ white, black }, state, "white", now);

    expect(result.time_control).toBe("180+2");
    expect(result).not.toHaveProperty("white_time_control");
    expect(result).not.toHaveProperty("black_time_control");
});

test("formats different controls independently", () => {
    const white = {
        ...human,
        timeControl: { seconds: 300_000, increment: 0 },
    };

    const result = createGameHeaders({ white, black: engine }, state, "white", now);

    expect(result).toHaveProperty("time_control", undefined);
    expect(result.white_time_control).toBe("300");
    expect(result.black_time_control).toBe("-");
});

test("preserves omitted fields while clearing any explicitly undefined fields", () => {
    const unrated: OpponentSettings = {
        type: "engine",
        engine: null,
        go: { t: "Depth", c: 24 },
    };

    const previous = {
        white_elo: 1700,
        black_elo: 2400,
        time_control: "60",
        white_time_control: "90",
    };

    const patch = createGameHeaders({ white: human, black: unrated }, state, "white", now);

    expect(patch).not.toHaveProperty("white_elo");
    expect(patch).toHaveProperty("black_elo", undefined);

    expect({ ...previous, ...patch }).toMatchObject({
        white_elo: 1700,
        black_elo: undefined,
        time_control: undefined,
        white_time_control: "90",
    });
});
