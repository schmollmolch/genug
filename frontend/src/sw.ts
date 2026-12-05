/// <reference lib="webworker" />
import { initializeApp } from "firebase/app";
import { getMessaging, onBackgroundMessage } from "firebase/messaging/sw";

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: unknown };

void self.__WB_MANIFEST;

initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
});

onBackgroundMessage(getMessaging(), payload => {
  const title = payload.notification?.title ?? "genug!";
  const body = payload.notification?.body ?? "Zeit ist um. Bis bald!";
  void self.registration.showNotification(title, { body });
});
