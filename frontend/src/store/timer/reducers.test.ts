import { it, expect } from "vitest";
import { timerReducer } from "./reducers";
import {
  pauseTimer,
  continueTimer,
  expireTimer,
  addTimer,
  createTimer
} from "./actions";
import { Timer } from "../../../../types";

const baseTimer: Timer = {
  id: "t1",
  name: "John plays Splatoon",
  status: "running",
  started: new Date(Date.now() - 60_000).toISOString(),
  remainingSecondsSinceLastStart: 3600
};

const stateWith = (timer: Timer) => timerReducer(undefined, addTimer(timer));

it("continue sets status running and resets started", () => {
  const paused: Timer = { ...baseTimer, status: "paused" };
  const state = timerReducer(stateWith(paused), continueTimer(paused));
  expect(state.timers[0].status).toBe("running");
  expect(new Date(state.timers[0].started).getTime()).toBeGreaterThan(
    Date.now() - 5000
  );
});

it("pause subtracts elapsed seconds", () => {
  const state = timerReducer(stateWith(baseTimer), pauseTimer(baseTimer));
  expect(state.timers[0].status).toBe("paused");
  expect(state.timers[0].remainingSecondsSinceLastStart).toBeLessThanOrEqual(
    3600 - 59
  );
  expect(state.timers[0].remainingSecondsSinceLastStart).toBeGreaterThan(3600 - 70);
});

it("expire sets status expired and zeroes remaining", () => {
  const state = timerReducer(stateWith(baseTimer), expireTimer(baseTimer));
  expect(state.timers[0].status).toBe("expired");
  expect(state.timers[0].remainingSecondsSinceLastStart).toBe(0);
});

it("create adds a new paused timer with the budget as remaining seconds", () => {
  const state = timerReducer(undefined, createTimer("Breakfast", 30));
  expect(state.timers).toHaveLength(1);
  const created = state.timers[0];
  expect(created.name).toBe("Breakfast");
  expect(created.status).toBe("paused");
  expect(created.remainingSecondsSinceLastStart).toBe(30 * 60);
  expect(created.id).toBeTruthy();
  expect(new Date(created.started).getTime()).toBeGreaterThan(Date.now() - 5000);
});

it("add is an upsert: re-adding the same id does not duplicate", () => {
  const state = timerReducer(
    stateWith(baseTimer),
    addTimer({ ...baseTimer, name: "renamed" })
  );
  expect(state.timers).toHaveLength(1);
  expect(state.timers[0].name).toBe("renamed");
});
