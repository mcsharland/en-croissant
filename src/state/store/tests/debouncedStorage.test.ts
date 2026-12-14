import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
    copyPersistedSessionSnapshot,
    createDebouncedSessionStorage,
    readPersistedSessionSnapshot,
} from "../debouncedStorage";

beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
});

afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    sessionStorage.clear();
});

test("reads the persisted snapshot without parsing or default", () => {
    expect(readPersistedSessionSnapshot("tab")).toBeNull();

    sessionStorage.setItem("tab", "");
    expect(readPersistedSessionSnapshot("tab")).toBe("");

    sessionStorage.setItem("tab", "not JSON");
    expect(readPersistedSessionSnapshot("tab")).toBe("not JSON");
});

test("copies a stored snapshot without reserialization", () => {
    const snapshot = '{ "state": { "dirty": true }, "version": 0 }';

    sessionStorage.setItem("tab", snapshot);
    copyPersistedSessionSnapshot("tab", "duplicate");

    expect(sessionStorage.getItem("duplicate")).toBe(snapshot);
});

test("does not write a destination for missing or empty source", () => {
    copyPersistedSessionSnapshot("tab", "duplicate");
    expect(sessionStorage.getItem("duplicate")).toBeNull();

    sessionStorage.setItem("tab", "");
    sessionStorage.setItem("duplicate", "existing");

    copyPersistedSessionSnapshot("tab", "duplicate");
    expect(sessionStorage.getItem("duplicate")).toBe("existing");
});

test("persistant reads and copies ignore pending writes until after flush", () => {
    const storage = createDebouncedSessionStorage<{ dirty: boolean }>();

    const persisted = { state: { dirty: false }, version: 0 };
    const pending = { state: { dirty: true }, version: 0 };

    sessionStorage.setItem("tab", JSON.stringify(persisted));
    storage.setItem("tab", pending);

    expect(storage.getItem("tab")).toEqual(pending);
    expect(readPersistedSessionSnapshot("tab")).toBe(JSON.stringify(persisted));

    copyPersistedSessionSnapshot("tab", "duplicate");
    expect(sessionStorage.getItem("duplicate")).toBe(JSON.stringify(persisted));

    vi.advanceTimersByTime(300);

    expect(readPersistedSessionSnapshot("tab")).toBe(JSON.stringify(pending));
    expect(storage.getItem("tab")).toEqual(pending);
    expect(sessionStorage.getItem("duplicate")).toBe(JSON.stringify(persisted));
});

test("pending-only state is not copied before persistence", () => {
    const storage = createDebouncedSessionStorage<{ dirty: boolean }>();
    const pending = { state: { dirty: true }, version: 0 };

    storage.setItem("tab", pending);

    expect(storage.getItem("tab")).toEqual(pending);
    expect(readPersistedSessionSnapshot("tab")).toBeNull();

    copyPersistedSessionSnapshot("tab", "duplicate");
    expect(sessionStorage.getItem("duplicate")).toBeNull();

    vi.advanceTimersByTime(300);

    copyPersistedSessionSnapshot("tab", "duplicate");
    expect(sessionStorage.getItem("duplicate")).toBe(JSON.stringify(pending));
});
