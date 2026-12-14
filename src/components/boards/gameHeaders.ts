import type { GameHeaders } from "@/utils/treeReducer";
import type { OpponentSettings } from "./OpponentForm";

export function createGameHeaders(
    playerSettings: { white: OpponentSettings; black: OpponentSettings },
    state: { whitePlayer: string; blackPlayer: string },
    boardOrientation: NonNullable<GameHeaders["orientation"]>,
    now: Date,
): Partial<GameHeaders> {
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, ".");
    const timeStr = now.toISOString().slice(11, 19);

    const whiteIsEngine = playerSettings.white.type === "engine";
    const blackIsEngine = playerSettings.black.type === "engine";
    let eventStr = "Casual Game";
    if (whiteIsEngine && blackIsEngine) {
        eventStr = "Engine Match";
    } else if (whiteIsEngine || blackIsEngine) {
        eventStr = "Player vs Engine";
    } else {
        eventStr = "Player Match";
    }

    const formatTimeControl = (settings: OpponentSettings): string => {
        if (!settings.timeControl) return "-";
        const seconds = settings.timeControl.seconds / 1000;
        const increment = (settings.timeControl.increment ?? 0) / 1000;
        return increment ? `${seconds}+${increment}` : `${seconds}`;
    };

    const whiteTimeControl = formatTimeControl(playerSettings.white);
    const blackTimeControl = formatTimeControl(playerSettings.black);
    const sameTimeControl = whiteTimeControl === blackTimeControl;

    const newHeaders: Partial<GameHeaders> = {
        white: state.whitePlayer,
        black: state.blackPlayer,
        event: eventStr,
        site: "En Croissant",
        date: dateStr,
        time: timeStr,
        time_control: undefined,
        orientation: boardOrientation,
    };

    if (sameTimeControl) {
        if (whiteTimeControl !== "-") {
            newHeaders.time_control = whiteTimeControl;
        }
    } else {
        newHeaders.white_time_control = whiteTimeControl;
        newHeaders.black_time_control = blackTimeControl;
    }

    if (playerSettings.white.type === "engine") {
        newHeaders.white_elo = playerSettings.white.engine?.elo ?? undefined;
    }

    if (playerSettings.black.type === "engine") {
        newHeaders.black_elo = playerSettings.black.engine?.elo ?? undefined;
    }

    return newHeaders;
}
