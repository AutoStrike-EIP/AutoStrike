"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/config";
import type { Finding } from "@/lib/types";

/**
 * Charge les résultats d'un scénario. `version` (sa date de mise à jour) relance
 * le chargement quand le WebSocket annonce un changement.
 */
export function useFindings(scenarioId: string | null, version: string | null) {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!scenarioId) return;
    let cancelled = false;
    fetch(`${API_URL}/scenarios/${scenarioId}/findings`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: Finding[]) => {
        if (!cancelled) {
          setFindings(data);
          setError(false);
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [scenarioId, version]);

  return { findings: scenarioId ? findings : [], error };
}
