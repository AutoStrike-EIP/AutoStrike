"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Finding, ScenarioResult } from "@/lib/types";

/** Verdict lisible par un généraliste IT, aligné sur le gate (ADR-001, ADR-004). */
function verdict(finding: Finding): { label: string; variant: "default" | "secondary" | "destructive" | "outline" } {
  if (finding.executionStatus !== "SUCCESS")
    return { label: "Échouée / non jouée", variant: "outline" };
  if (finding.detected === null)
    return { label: "Réussie, détection à vérifier", variant: "secondary" };
  return finding.detected
    ? { label: "Réussie mais vue par la défense", variant: "secondary" }
    : { label: "Réussie et invisible", variant: "destructive" };
}

function FindingRows({ findings, ranked }: { findings: Finding[]; ranked: boolean }) {
  return findings.map((f) => {
    const v = verdict(f);
    return (
      <TableRow key={`${f.host}-${f.stepOrder}`}>
        {ranked && <TableCell className="font-semibold">{f.priorityRank}</TableCell>}
        <TableCell>{f.host}</TableCell>
        <TableCell>
          {f.technique} · {f.tactic}
        </TableCell>
        <TableCell>
          <Badge variant={v.variant}>{v.label}</Badge>
        </TableCell>
      </TableRow>
    );
  });
}

/** Les 5 lignes à corriger en premier (ADR-006), puis le détail complet. */
export function PriorityList({
  scenario,
  findings,
  error,
}: {
  scenario: ScenarioResult;
  findings: Finding[];
  error: boolean;
}) {
  const top = findings.filter((f) => f.priorityRank !== null);
  const rest = findings.filter((f) => f.priorityRank === null);

  return (
    <section className="flex flex-col gap-3 rounded-lg border p-4">
      <h2 className="text-lg font-semibold">À corriger en premier — {scenario.name}</h2>
      {error && (
        <p className="text-sm text-destructive">Impossible de charger les résultats.</p>
      )}
      {!error && findings.length === 0 && (
        <p className="text-sm text-muted-foreground">Pas encore de résultat pour ce scénario.</p>
      )}
      {findings.length > 0 && top.length === 0 && (
        <p className="text-sm">
          Aucune attaque n&apos;a réussi sans être vue par la défense : rien à corriger en priorité.
        </p>
      )}
      {top.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>Hôte</TableHead>
              <TableHead>Technique</TableHead>
              <TableHead>Verdict</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <FindingRows findings={top} ranked />
          </TableBody>
        </Table>
      )}
      {rest.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm text-muted-foreground">
            Détail : {rest.length} autres résultats
          </summary>
          <Table>
            <TableBody>
              <FindingRows findings={rest} ranked={false} />
            </TableBody>
          </Table>
        </details>
      )}
    </section>
  );
}
