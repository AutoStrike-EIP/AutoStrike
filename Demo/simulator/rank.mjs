// Filtre à étages (ADR-001) et liste de 5 (ADR-006), partagés avec le test.

export const TOP_N = 5;

/**
 * Étage 1 : ne garde que « réussi ET non détecté » ; un verdict de détection inconnu (null)
 * ne passe jamais (ADR-004). Étage 2 : plus profond dans la chaîne d'abord, puis hôte de
 * production avant hôte de test.
 *
 * @param findings [{ stepOrder, host, criticality, executionStatus, detected }]
 * @returns Map "stepOrder:host" -> rang (1 à TOP_N)
 */
export function rank(findings) {
  const qualified = findings
    .filter((f) => f.executionStatus === "SUCCESS" && f.detected === false)
    .sort(
      (a, b) =>
        b.stepOrder - a.stepOrder ||
        (a.criticality === "PRODUCTION" ? 0 : 1) - (b.criticality === "PRODUCTION" ? 0 : 1),
    );
  return new Map(qualified.slice(0, TOP_N).map((f, i) => [`${f.stepOrder}:${f.host}`, i + 1]));
}
