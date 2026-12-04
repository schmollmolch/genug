import {
  AuthState,
  AuthActionTypes,
  LOGIN_SUCCEEDED,
  LOGIN_GOOGLE,
  LOGIN_FAILED,
  LOGOUT
} from "./types";

const initialState: AuthState = {
  isLoggedIn: false,
  loginProvider: "none"
};

export function authReducer(
  state = initialState,
  action: AuthActionTypes
): AuthState {
  switch (action.type) {
    case LOGIN_GOOGLE: {
      return {
        ...state,
        isLoggedIn: "inprogress",
        loginProvider: "google"
      };
    }
    case LOGIN_SUCCEEDED: {
      return {
        ...state,
        isLoggedIn: true,
        email: action.email
      };
    }
    case LOGIN_FAILED: {
      return {
        ...state,
        isLoggedIn: "failed",
        email: undefined,
        loginProvider: "none"
      };
    }
    case LOGOUT: {
      return {
        ...state,
        isLoggedIn: false,
        email: undefined,
        loginProvider: "none"
      };
    }
    default:
      return state;
  }
}
