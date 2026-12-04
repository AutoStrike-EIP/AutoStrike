"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LaunchScenarioForm } from "@/components/launch-scenario-form";
import { PriorityList } from "@/components/priority-list";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { useFindings } from "@/hooks/use-findings";
import { useBackendSocket } from "@/hooks/use-backend-socket";
import { useScenarioTemplates } from "@/hooks/use-scenario-templates";
import type { ScenarioStatus } from "@/lib/types";

const STATUS_VARIANT: Record<
  ScenarioStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  CREATED: "outline",
  RUNNING: "outline",
  SUCCESS: "secondary",
  FAILED: "destructive",
};

function ConnectionBadge({
  status,
}: {
  status: "connecting" | "connected" | "disconnected";
}) {
  const t = useTranslations("header.connection");
  const variant =
    status === "connected"
      ? "default"
      : status === "connecting"
        ? "secondary"
        : "destructive";
  return <Badge variant={variant}>{t(status)}</Badge>;
}

export default function Home() {
  const t = useTranslations();
  const locale = useLocale();
  const { scenarios, status, launchScenario, launchError } =
    useBackendSocket();
  const templates = useScenarioTemplates();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Sans choix explicite, on montre le scénario le plus récent.
  const selected =
    scenarios.find((s) => s.id === selectedId) ?? scenarios[0] ?? null;
  const { findings, error: findingsError } = useFindings(
    selected?.id ?? null,
    selected?.updatedAt ?? null,
  );

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Image src="/logo.svg" alt="" width={36} height={36} priority />
            <h1 className="text-xl font-semibold tracking-tight">
              Auto<span className="text-primary">Strike</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionBadge status={status} />
            <LocaleSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-6">
          <LaunchScenarioForm
            templates={templates.templates}
            templatesLoading={templates.loading}
            templatesError={templates.error}
            launchError={launchError}
            onLaunch={launchScenario}
          />

          <section className="rounded-xl border bg-card p-4">
            <h2 className="mb-2 text-base font-medium">{t("scenarios.title")}</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("scenarios.name")}</TableHead>
                  <TableHead>{t("scenarios.targets")}</TableHead>
                  <TableHead>{t("scenarios.status")}</TableHead>
                  <TableHead className="hidden 2xl:table-cell">{t("scenarios.updatedAt")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                      {t("scenarios.empty")}
                    </TableCell>
                  </TableRow>
                ) : (
                  scenarios.map((scenario) => (
                    <TableRow
                      key={scenario.id}
                      onClick={() => setSelectedId(scenario.id)}
                      className="cursor-pointer"
                      data-state={scenario.id === selected?.id ? "selected" : undefined}
                    >
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => setSelectedId(scenario.id)}
                          aria-pressed={scenario.id === selected?.id}
                          className="rounded-sm text-left font-medium outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:text-primary"
                        >
                          {scenario.name}
                        </button>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {t("scenarios.targetSummary", {
                          count: scenario.targets.length,
                          production: scenario.targets.filter((h) => h.criticality === "PRODUCTION").length,
                        })}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={STATUS_VARIANT[scenario.status]}
                          className={scenario.status === "RUNNING" ? "motion-safe:animate-pulse" : undefined}
                        >
                          {t(`status.${scenario.status}`)}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground 2xl:table-cell">
                        {new Date(scenario.updatedAt).toLocaleString(locale)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </section>
        </div>

        <div className="order-first lg:sticky lg:top-6 lg:order-none">
          {selected ? (
            <PriorityList scenario={selected} findings={findings} error={findingsError} />
          ) : (
            <section className="rounded-xl border border-dashed bg-accent/50 p-8 text-center text-sm text-muted-foreground">
              {t("scenarios.noSelection")}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
