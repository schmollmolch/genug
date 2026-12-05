import { User, Timer } from "../../../../types";
export interface TimerState extends User {}

export const PAUSE_TIMER = "PAUSE";
export const CONTINUE_TIMER = "CONTINUE";
export const ADD_TIMER = "ADD";
export const EXPIRE_TIMER = "EXPIRE";

interface TimerAction {
  type:
    | typeof PAUSE_TIMER
    | typeof CONTINUE_TIMER
    | typeof ADD_TIMER
    | typeof EXPIRE_TIMER;
  timer: Timer;
}

export type TimerActionTypes = TimerAction;
