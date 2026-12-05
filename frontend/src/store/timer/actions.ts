import { Timer } from "../../../../types";
import {
  PAUSE_TIMER,
  CONTINUE_TIMER,
  TimerActionTypes,
  ADD_TIMER,
  EXPIRE_TIMER,
  CREATE_TIMER
} from "./types";

export function buildTimer(name: string, durationMinutes: number): Timer {
  return {
    id: crypto.randomUUID(),
    name,
    status: "paused",
    started: new Date().toISOString(),
    remainingSecondsSinceLastStart: durationMinutes * 60
  };
}

export function createTimer(
  name: string,
  durationMinutes: number
): TimerActionTypes {
  return {
    type: CREATE_TIMER,
    name,
    durationMinutes
  };
}

export function pauseTimer(timer: Timer): TimerActionTypes {
  return {
    type: PAUSE_TIMER,
    timer: timer
  };
}

export function continueTimer(timer: Timer): TimerActionTypes {
  return {
    type: CONTINUE_TIMER,
    timer: timer
  };
}

export function addTimer(timer: Timer): TimerActionTypes {
  return {
    type: ADD_TIMER,
    timer: timer
  };
}

export function expireTimer(timer: Timer): TimerActionTypes {
  return {
    type: EXPIRE_TIMER,
    timer: timer
  };
}
