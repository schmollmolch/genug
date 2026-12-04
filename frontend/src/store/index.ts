import { createStore, combineReducers, applyMiddleware } from "redux";
import { combineEpics, createEpicMiddleware, Epic } from "redux-observable";

import { timerReducer } from "./timer/reducers";
import { authReducer } from "./auth/reducers";
import { authEffects } from "./auth/effects";
import { timerEffects } from "./timer/effects";
import { RootAction } from "./types";

export const rootEpic = combineEpics(authEffects, timerEffects) as Epic<
  RootAction,
  RootAction
>;

const rootReducer = combineReducers({
  auth: authReducer,
  timers: timerReducer
});

export type AppState = ReturnType<typeof rootReducer>;

const epicMiddleware = createEpicMiddleware();

export default function configureStore() {
  const store = createStore(rootReducer, applyMiddleware(epicMiddleware));

  epicMiddleware.run(rootEpic);

  return store;
}
