import React, { Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { registerSW } from "virtual:pwa-register";

import { I18nProvider } from "@lingui/react";
import { i18n } from "./i18n";

import { Provider } from "react-redux";
import { setupIonicReact } from "@ionic/react";

import App from "./App";
import LoadingApp from "./LoadingApp";
import configureStore from "./store";

setupIonicReact();

const store = configureStore();

createRoot(document.getElementById("root")!).render(
  <Suspense fallback={<LoadingApp />}>
    <I18nProvider i18n={i18n}>
      <Provider store={store}>
        <App />
      </Provider>
    </I18nProvider>
  </Suspense>
);

registerSW({ immediate: true });
