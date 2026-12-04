import { Observable, from, of } from "rxjs";
import { delay, map, flatMap, catchError } from "rxjs/operators";
import { ofType, combineEpics } from "redux-observable";
import { Timer } from "../../../../types";
import { TimerActionTypes, PAUSE_TIMER } from "./types";
import { continueTimer, addTimer } from "./actions";
import { AuthActionTypes, LOGIN_SUCCEEDED } from "../auth/types";
import { loginFailed } from "../auth/actions";
import { RootAction } from "../types";

const getTimer = (account: string): Observable<Timer> => {
  return from(
    fetch(`/api/timer/${encodeURI(account)}`, {
      headers: { accept: "application/json" }
    })
      .then(checkStatus)
      .then(res => res.json() as Promise<Timer>)
  );
};

const checkStatus = (response: Response) => {
  if (response.status >= 200 && response.status < 300) {
    return response;
  }
  const error = new Error(`HTTP Error ${response.statusText}`);
  // error.status = response.statusText;
  // error.response = response;
  // console.log(error); // eslint-disable-line no-console
  throw error;
};

const pauseEffect = (action$: Observable<RootAction>) =>
  action$.pipe(
    ofType(PAUSE_TIMER),
    delay(30000),
    map(a => continueTimer((a as TimerActionTypes).timer))
  );

const loadAfterLogin = (action$: Observable<RootAction>) =>
  action$.pipe(
    ofType(LOGIN_SUCCEEDED),
    map(a => (a as AuthActionTypes).email || ""),
    flatMap(getTimer),
    map(addTimer),
    catchError(err => {
      console.error(err.message);
      return of(loginFailed(err));
    })
  );

export const timerEffects = combineEpics(pauseEffect, loadAfterLogin);
