import type { LinguiConfig } from "@lingui/cli";

const config: LinguiConfig = {
  locales: ["en", "de"],
  sourceLocale: "en",
  catalogs: [
    {
      path: "src/locales/{locale}/messages",
      include: ["src"]
    }
  ]
};

export default config;
