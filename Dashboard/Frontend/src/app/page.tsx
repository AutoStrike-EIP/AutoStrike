"use client";

import Image from "next/image";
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
import { ThemeToggle } from "@/components/theme-toggle";
import { useFindings } from "@/hooks/use-findings";
import { useBackendSocket } from "@/hooks/use-backend-socket";
import { useScenarioTemplates } from "@/hooks/use-scenario-templates";
import type { ScenarioResult, ScenarioStatus } from "@/lib/types";

const STATUS_LABEL: Record<ScenarioStatus, string> = {
  CREATED: "Créé",
  RUNNING: "En cours",
  SUCCESS: "Succès",
  FAILED: "Échec",
};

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
  const label =
    status === "connected"
      ? "Back-end connecté"
      : status === "connecting"
        ? "Connexion en cours…"
        : "Back-end déconnecté";
  const variant =
    status === "connected"
      ? "default"
      : status === "connecting"
        ? "secondary"
        : "destructive";
  return <Badge variant={variant}>{label}</Badge>;
}

/** Ex. « 3 hôtes, dont 1 en production ». */
function describeTargets({ targets }: ScenarioResult): string {
  const production = targets.filter((t) => t.criticality === "PRODUCTION");
  const hosts = targets.length === 1 ? "1 hôte" : `${targets.length} hôtes`;
  return production.length === 0
    ? hosts
    : `${hosts}, dont ${production.length} en production`;
}

export default function Home() {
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
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Image src="/logo.svg" alt="" width={36} height={36} priority />
            <h1 className="text-xl font-semibold tracking-tight">
              Auto<span className="text-primary">Strike</span>
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionBadge status={status} />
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
            <h2 className="mb-2 text-base font-medium">Scénarios</h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Cibles</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="hidden 2xl:table-cell">Mis à jour</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                      Aucun scénario pour le moment. Lancez-en un ci-dessus.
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
                        {describeTargets(scenario)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={STATUS_VARIANT[scenario.status]}
                          className={scenario.status === "RUNNING" ? "motion-safe:animate-pulse" : undefined}
                        >
                          {STATUS_LABEL[scenario.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground 2xl:table-cell">
                        {new Date(scenario.updatedAt).toLocaleString("fr-FR")}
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
              Les 5 failles à corriger en premier s&apos;afficheront ici dès qu&apos;un scénario aura des résultats.
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
