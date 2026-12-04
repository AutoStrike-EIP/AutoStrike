import type { Locale } from "./locale-provider";
import type fr from "./messages/fr.json";

// Clés de traduction vérifiées par `tsc` : une faute de frappe dans t("...") ne compile pas.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof fr;
  }
}
