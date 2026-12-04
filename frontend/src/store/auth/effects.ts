import { Observable, of, from } from "rxjs";
import { ofType, combineEpics } from "redux-observable";
import { map, flatMap, catchError, ignoreElements } from "rxjs/operators";
import {
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  onAuthStateChanged,
  User
} from "firebase/auth";
import { auth } from "../../firebase";
import { LOGIN_GOOGLE, LOGOUT } from "./types";
import { loginSucceeded, loginFailed, logout } from "./actions";
import { RootAction } from "../types";

const loginGoogleEffect = (action$: Observable<RootAction>) =>
  action$.pipe(
    ofType(LOGIN_GOOGLE),
    flatMap(() =>
      from(signInWithPopup(auth, new GoogleAuthProvider())).pipe(
        map(credential => loginSucceeded(credential.user.email || "")),
        catchError(err => {
          console.error(err.message);
          return of(loginFailed(err.message));
        })
      )
    )
  );

const authStateEffect = () =>
  new Observable<User | null>(subscriber =>
    onAuthStateChanged(auth, user => subscriber.next(user))
  ).pipe(
    map(user => (user ? loginSucceeded(user.email || "") : logout()))
  );

const logoutEffect = (action$: Observable<RootAction>) =>
  action$.pipe(
    ofType(LOGOUT),
    flatMap(() => from(signOut(auth)).pipe(ignoreElements()))
  );

export const authEffects = combineEpics(
  loginGoogleEffect,
  authStateEffect,
  logoutEffect
);
