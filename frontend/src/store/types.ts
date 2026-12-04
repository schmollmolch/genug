import { TimerActionTypes } from "./timer/types";
import { AuthActionTypes } from "./auth/types";

export type RootAction = TimerActionTypes | AuthActionTypes;
