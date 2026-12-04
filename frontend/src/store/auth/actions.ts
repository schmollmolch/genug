import {
  AuthActionTypes,
  LOGIN_GOOGLE,
  LOGIN_SUCCEEDED,
  LOGIN_FAILED,
  LOGOUT
} from "./types";

export function loginGoogle(): AuthActionTypes {
  return {
    type: LOGIN_GOOGLE
  };
}

export function loginSucceeded(email: string): AuthActionTypes {
  return {
    type: LOGIN_SUCCEEDED,
    email: email
  };
}

export function loginFailed(error: string): AuthActionTypes {
  return {
    type: LOGIN_FAILED
  };
}

export function logout(): AuthActionTypes {
  return {
    type: LOGOUT
  };
}
