"use client";

import { NextIntlClientProvider } from "next-intl";
import { useSyncExternalStore, type ReactNode } from "react";
import en from "./messages/en.json";
import fr from "./messages/fr.json";

export type Locale = "fr" | "en";

// satisfies : une clé présente en français et absente en anglais casse `tsc`.
const MESSAGES = { fr, en } satisfies Record<Locale, typeof fr>;

// La langue vit dans l'attribut `lang` de <html>, posé avant React par le script de layout.tsx.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => observer.disconnect();
}
const getLocale = (): Locale => (document.documentElement.lang === "en" ? "en" : "fr");

/** Change la langue sans recharger la page ; le choix est gardé dans localStorage. */
export function setLocale(locale: Locale) {
  localStorage.setItem("locale", locale);
  document.documentElement.lang = locale;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  // Rendu serveur en français ; le navigateur passe à la langue choisie dès l'hydratation.
  const locale = useSyncExternalStore(subscribe, getLocale, () => "fr" as const);
  return (
    <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]}>
      {children}
    </NextIntlClientProvider>
  );
}
