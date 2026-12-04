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
  RUNNING: "secondary",
  SUCCESS: "default",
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
  const selected = scenarios.find((s) => s.id === selectedId) ?? null;
  const { findings, error: findingsError } = useFindings(
    selected?.id ?? null,
    selected?.updatedAt ?? null,
  );

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image src="/logo.svg" alt="" width={40} height={40} priority />
          <h1 className="text-2xl font-semibold">
            Auto<span className="text-primary">Strike</span>
            <span className="ml-2 text-base font-normal text-muted-foreground">
              Dashboard
            </span>
          </h1>
        </div>
        <ConnectionBadge status={status} />
      </div>

      <LaunchScenarioForm
        templates={templates.templates}
        templatesLoading={templates.loading}
        templatesError={templates.error}
        launchError={launchError}
        onLaunch={launchScenario}
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>Cibles</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead>Mis à jour</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {scenarios.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                Aucun scénario pour le moment.
              </TableCell>
            </TableRow>
          ) : (
            scenarios.map((scenario) => (
              <TableRow
                key={scenario.id}
                onClick={() => setSelectedId(scenario.id)}
                className="cursor-pointer"
                data-state={scenario.id === selectedId ? "selected" : undefined}
              >
                <TableCell>
                  <button
                    type="button"
                    onClick={() => setSelectedId(scenario.id)}
                    className="rounded-sm text-left font-medium outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {scenario.name}
                  </button>
                </TableCell>
                <TableCell>{describeTargets(scenario)}</TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[scenario.status]}>
                    {STATUS_LABEL[scenario.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  {new Date(scenario.updatedAt).toLocaleString("fr-FR")}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {selected && (
        <PriorityList scenario={selected} findings={findings} error={findingsError} />
      )}
    </main>
  );
}
