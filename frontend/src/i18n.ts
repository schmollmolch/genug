import { setupI18n } from "@lingui/core";
import { messages as catalogDe } from "./locales/de/messages.po";
import { messages as catalogEn } from "./locales/en/messages.po";

export const locales = {
  en: "English",
  de: "Deutsch"
};
export const defaultLocale = navigator.language.split("-")[0] || "de";

export const i18n = setupI18n({
  locale: defaultLocale,
  locales: ["en", "de"],
  messages: { en: catalogEn, de: catalogDe }
});
