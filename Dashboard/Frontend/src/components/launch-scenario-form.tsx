"use client";

import { useId, useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type {
  HostCriticality,
  LaunchError,
  LaunchScenarioRequest,
  ScenarioTemplate,
} from "@/lib/types";

/** Mêmes caractères autorisés que le Back-end : nom DNS ou adresse IP. */
const HOST_PATTERN = /^[A-Za-z0-9.:-]+$/;
const MAX_TARGETS = 50;

const FIELD_CLASS =
  "h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

interface TargetRow {
  key: number;
  host: string;
  criticality: HostCriticality;
}

interface LaunchScenarioFormProps {
  templates: ScenarioTemplate[];
  templatesLoading: boolean;
  templatesError: boolean;
  launchError: LaunchError | null;
  onLaunch: (request: LaunchScenarioRequest) => Promise<boolean>;
}

let nextRowKey = 0;
function newRow(): TargetRow {
  nextRowKey += 1;
  return { key: nextRowKey, host: "", criticality: "TEST" };
}

export function LaunchScenarioForm({
  templates,
  templatesLoading,
  templatesError,
  launchError,
  onLaunch,
}: LaunchScenarioFormProps) {
  const t = useTranslations("launch");
  const ids = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [targets, setTargets] = useState<TargetRow[]>(() => [newRow()]);
  const [launching, setLaunching] = useState(false);

  const template =
    templates.find((t) => t.id === selectedId) ?? templates[0] ?? null;
  const hostsValid = targets.every((t) => HOST_PATTERN.test(t.host.trim()));
  const canLaunch = template !== null && hostsValid && !launching;

  function updateTarget(key: number, patch: Partial<TargetRow>) {
    setTargets((rows) =>
      rows.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canLaunch) return;
    setLaunching(true);
    const launched = await onLaunch({
      templateId: template.id,
      name: name.trim() || undefined,
      targets: targets.map(({ host, criticality }) => ({
        host: host.trim(),
        criticality,
      })),
    });
    setLaunching(false);
    if (launched) {
      setName("");
      setTargets([newRow()]);
    }
  }

  if (templatesLoading) {
    return (
      <p className="text-sm text-muted-foreground">{t("loading")}</p>
    );
  }
  if (templatesError || template === null) {
    return (
      <p className="text-sm text-destructive">{t("templatesError")}</p>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <h2 className="text-base font-medium">{t("title")}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm" htmlFor={`${ids}-template`}>
          {t("template")}
          <select
            id={`${ids}-template`}
            className={FIELD_CLASS}
            value={template.id}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm" htmlFor={`${ids}-name`}>
          {t("name")}
          <input
            id={`${ids}-name`}
            className={FIELD_CLASS}
            value={name}
            maxLength={255}
            placeholder={template.name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      </div>

      <div className="flex flex-col gap-1.5 text-sm">
        <p className="text-muted-foreground">{template.description}</p>
        <ol className="flex flex-col gap-1">
          {template.steps.map((step) => (
            <li key={step.order}>
              <span className="font-mono">{step.technique}</span>{" "}
              {step.techniqueName}{" "}
              <span className="text-muted-foreground">({step.tactic})</span>
            </li>
          ))}
        </ol>
      </div>

      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-1.5 text-sm">{t("hosts")}</legend>
        {targets.map((row, index) => {
          const invalid =
            row.host.trim() !== "" && !HOST_PATTERN.test(row.host.trim());
          return (
            <div key={row.key} className="flex items-center gap-2">
              <input
                aria-label={t("host", { index: index + 1 })}
                aria-invalid={invalid}
                className={`${FIELD_CLASS} min-w-0 flex-1 font-mono`}
                value={row.host}
                maxLength={255}
                placeholder={t("hostPlaceholder")}
                onChange={(e) => updateTarget(row.key, { host: e.target.value })}
              />
              <select
                aria-label={t("criticality", { index: index + 1 })}
                className={FIELD_CLASS}
                value={row.criticality}
                onChange={(e) =>
                  updateTarget(row.key, {
                    criticality: e.target.value as HostCriticality,
                  })
                }
              >
                <option value="PRODUCTION">{t("PRODUCTION")}</option>
                <option value="TEST">{t("TEST")}</option>
              </select>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("removeHost", { index: index + 1 })}
                disabled={targets.length === 1}
                onClick={() =>
                  setTargets((rows) => rows.filter((r) => r.key !== row.key))
                }
              >
                <Trash2 />
              </Button>
            </div>
          );
        })}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          disabled={targets.length >= MAX_TARGETS}
          onClick={() => setTargets((rows) => [...rows, newRow()])}
        >
          <Plus />
          {t("addHost")}
        </Button>
      </fieldset>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={!canLaunch}>
          {launching ? t("submitting") : t("submit")}
        </Button>
        {launchError && (
          <p className="text-sm text-destructive" role="alert">
            {launchError === "network" || launchError === 400 || launchError === 503
              ? t(`error.${launchError}`)
              : t("error.other", { status: launchError })}
          </p>
        )}
      </div>
    </form>
  );
}
