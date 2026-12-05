// @vitest-environment jsdom
import React, { act } from "react";
import { it, expect, vi } from "vitest";

vi.mock("./firebase", () => ({ app: {}, auth: {} }));
vi.mock("firebase/auth", () => ({
  onAuthStateChanged: () => () => {},
  signInWithPopup: () => Promise.reject(new Error("not available in tests")),
  signOut: () => Promise.resolve(),
  GoogleAuthProvider: class {}
}));
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { I18nProvider } from "@lingui/react";
import App from "./App";
import configureStore from "./store";
import { i18n } from "./i18n";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

it("renders without crashing", async () => {
  const div = document.createElement("div");
  const root = createRoot(div);
  await act(async () => {
    root.render(
      <I18nProvider i18n={i18n}>
        <Provider store={configureStore()}>
          <App />
        </Provider>
      </I18nProvider>
    );
  });
  expect(div.innerHTML).toBeTruthy();
  await act(async () => {
    root.unmount();
  });
});
