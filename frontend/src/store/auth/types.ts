export interface AuthState {
  isLoggedIn: boolean | "inprogress" | "failed";
  loginProvider: "google" | "none";
  email?: string;
}

export const LOGIN_GOOGLE = "LOGIN_GOOGLE";
export const LOGIN_SUCCEEDED = "LOGIN_SUCCEEDED";
export const LOGIN_FAILED = "LOGIN_FAILED";
export const LOGOUT = "LOGOUT";

interface LoginAction {
  type:
    | typeof LOGIN_GOOGLE
    | typeof LOGIN_SUCCEEDED
    | typeof LOGIN_FAILED
    | typeof LOGOUT;
  email?: string;
}

export type AuthActionTypes = LoginAction;
