import { Observable, from, of } from "rxjs";
import { map, flatMap, catchError, ignoreElements } from "rxjs/operators";
import { ofType, combineEpics } from "redux-observable";
import { Timer } from "../../../../types";
import {
  TimerActionTypes,
  PAUSE_TIMER,
  CONTINUE_TIMER,
  EXPIRE_TIMER,
  CREATE_TIMER,
  CreateTimerAction,
  TimerAction
} from "./types";
import { addTimer, buildTimer } from "./actions";
import { AuthActionTypes, LOGIN_SUCCEEDED } from "../auth/types";
import { loginFailed } from "../auth/actions";
import { RootAction } from "../types";
import { auth } from "../../firebase";

const checkStatus = (response: Response) => {
  if (response.status >= 200 && response.status < 300) {
    return response;
  }
  throw new Error(`HTTP Error ${response.statusText}`);
};

const authHeaders = async (): Promise<Record<string, string>> => {
  const token = await auth.currentUser?.getIdToken();
  return token ? { authorization: `Bearer ${token}` } : {};
};

const getTimers = (account: string): Observable<Timer[]> =>
  from(
    authHeaders().then(headers =>
      fetch(`/api/timer/${encodeURI(account)}`, {
        headers: { accept: "application/json", ...headers }
      })
        .then(checkStatus)
        .then(res => res.json() as Promise<Timer[]>)
    )
  );

const syncTimer = (timer: Timer) =>
  from(
    (async () => {
      const user = auth.currentUser;
      if (!user) throw new Error("not logged in");
      const headers = await authHeaders();
      const res = await fetch(`/api/timer/${encodeURI(user.uid)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json", ...headers },
        body: JSON.stringify(timer)
      });
      return checkStatus(res);
    })()
  );

const updatedTimer = (action: TimerAction): Timer => {
  const t = action.timer;
  if (action.type === CONTINUE_TIMER) {
    return { ...t, status: "running", started: new Date().toISOString() };
  }
  if (action.type === EXPIRE_TIMER) {
    return { ...t, status: "expired", remainingSecondsSinceLastStart: 0 };
  }
  return {
    ...t,
    status: "paused",
    remainingSecondsSinceLastStart:
      t.remainingSecondsSinceLastStart -
      Math.floor((Date.now() - new Date(t.started).getTime()) / 1000)
  };
};

const syncEffect = (action$: Observable<RootAction>) =>
  action$.pipe(
    ofType(PAUSE_TIMER, CONTINUE_TIMER, EXPIRE_TIMER),
    map(a => updatedTimer(a as TimerAction)),
    flatMap(syncTimer),
    ignoreElements(),
    catchError(err => {
      console.error(err.message);
      return of();
    })
  );

const createTimerEffect = (action$: Observable<RootAction>) =>
  action$.pipe(
    ofType(CREATE_TIMER),
    map(a => buildTimer((a as CreateTimerAction).name, (a as CreateTimerAction).durationMinutes)),
    flatMap(timer =>
      from(
        (async () => {
          const user = auth.currentUser;
          if (!user) throw new Error("not logged in");
          const headers = await authHeaders();
          const res = await fetch(`/api/timer/${encodeURI(user.uid)}`, {
            method: "POST",
            headers: { "content-type": "application/json", ...headers },
            body: JSON.stringify(timer)
          });
          checkStatus(res);
          return timer;
        })()
      )
    ),
    map(addTimer),
    catchError(err => {
      console.error(err.message);
      return of();
    })
  );

const loadAfterLogin = (action$: Observable<RootAction>) =>
  action$.pipe(
    ofType(LOGIN_SUCCEEDED),
    map(() => auth.currentUser?.uid || ""),
    flatMap(getTimers),
    flatMap(timers => from(timers.map(addTimer))),
    catchError(err => {
      console.error(err.message);
      return of(loginFailed(err));
    })
  );

export const timerEffects = combineEpics(
  syncEffect,
  loadAfterLogin,
  createTimerEffect
);
