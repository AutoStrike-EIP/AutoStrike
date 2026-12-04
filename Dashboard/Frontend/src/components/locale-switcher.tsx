"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { setLocale } from "@/i18n/locale-provider";

/** Bascule français/anglais ; affiche la langue vers laquelle on passe. */
export function LocaleSwitcher() {
  const locale = useLocale();
  const t = useTranslations("header");
  const next = locale === "fr" ? "en" : "fr";

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setLocale(next)}
      aria-label={t("switchLocale")}
      title={t("switchLocale")}
      className="font-mono text-xs"
    >
      <span lang={next}>{next.toUpperCase()}</span>
    </Button>
  );
}
