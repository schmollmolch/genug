import { setupI18n, Messages } from "@lingui/core";
import catalogDe from "./locales/de/messages";
import catalogEn from "./locales/en/messages";

export const locales = {
  en: "English",
  de: "Deutsch"
};
export const defaultLocale = navigator.language.split("-")[0] || "de";

export const i18n = setupI18n({
  locale: defaultLocale,
  locales: ["en", "de"],
  messages: {
    en: catalogEn.messages as unknown as Messages,
    de: catalogDe.messages as unknown as Messages
  }
});
