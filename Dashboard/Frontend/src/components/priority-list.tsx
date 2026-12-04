"use client";

import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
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

type Verdict = {
  label: "notRun" | "unknown" | "detected" | "invisible";
  variant: "destructive" | "warning" | "outline";
};

/** Verdict lisible par un généraliste IT, aligné sur le gate (ADR-001, ADR-004). */
function verdict(finding: Finding): Verdict {
  if (finding.executionStatus !== "SUCCESS")
    return { label: "notRun", variant: "outline" };
  if (finding.detected === null)
    return { label: "unknown", variant: "warning" };
  return finding.detected
    ? { label: "detected", variant: "outline" }
    : { label: "invisible", variant: "destructive" };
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
  const t = useTranslations("priority");
  const reduceMotion = useReducedMotion();
  const top = findings.filter((f) => f.priorityRank !== null);
  const rest = findings.filter((f) => f.priorityRank === null);

  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-5">
      <div>
        <h2 className="text-base font-medium">{t("title")}</h2>
        <p className="text-sm text-muted-foreground">{scenario.name}</p>
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {t("loadError")}
        </p>
      )}
      {!error && findings.length === 0 && (
        <p className="rounded-lg bg-accent/50 p-4 text-sm text-muted-foreground">
          {t("empty")}
        </p>
      )}
      {findings.length > 0 && top.length === 0 && (
        <p className="rounded-lg bg-accent/50 p-4 text-sm">
          {t("nothingToFix")}
        </p>
      )}

      {top.length > 0 && (
        <ol className="flex flex-col gap-2">
          {top.map((f, index) => {
            const v = verdict(f);
            return (
              <motion.li
                key={`${f.host}-${f.stepOrder}`}
                // layout : la ligne glisse à sa place quand le classement change.
                layout={!reduceMotion}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: reduceMotion ? 0 : index * 0.05 }}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border px-4 py-3"
              >
                <span className="w-6 text-2xl font-semibold tabular-nums text-muted-foreground">
                  {f.priorityRank}
                </span>
                <div className="flex min-w-40 flex-1 flex-col gap-0.5">
                  <span className="truncate font-mono text-sm">{f.host}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    <span className="font-mono">{f.technique}</span> · {f.tactic}
                  </span>
                </div>
                <Badge variant={v.variant}>{t(`verdicts.${v.label}`)}</Badge>
              </motion.li>
            );
          })}
        </ol>
      )}

      {rest.length > 0 && (
        <details className="group">
          <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
            {t("details", { count: rest.length })}
          </summary>
          <Table className="mt-2">
            <TableHeader>
              <TableRow>
                <TableHead>{t("host")}</TableHead>
                <TableHead>{t("technique")}</TableHead>
                <TableHead>{t("verdict")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rest.map((f) => {
                const v = verdict(f);
                return (
                  <TableRow key={`${f.host}-${f.stepOrder}`}>
                    <TableCell className="font-mono">{f.host}</TableCell>
                    <TableCell>
                      <span className="font-mono">{f.technique}</span>{" "}
                      <span className="text-muted-foreground">· {f.tactic}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={v.variant}>{t(`verdicts.${v.label}`)}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </details>
      )}
    </section>
  );
}
