# Démo : pipeline complet, agents simulés

Le serveur Rust (Task Manager, agents) n'est pas encore livré. Pour présenter le parcours complet,
le service `simulator` tient son rôle : il lit `campaign.created`, « joue » chaque étape sur chaque
hôte, écrit les résultats dans `findings`, classe le top 5 (ADR-001, ADR-006) et annonce
`campaign.updated`. **Rien n'est exécuté sur les hôtes : les résultats sont tirés au sort.**

## Lancer

```bash
docker compose --profile demo up --build
```

Puis http://localhost:3000 : lancer « Linux basique (v1) » sur quelques hôtes, par exemple
`web-01` et `db-01` en production, `dev-01` en test. Les résultats arrivent toutes les 1,5 s
(`STEP_DELAY_MS`), puis le top 5 se classe.

Un même hôte donne toujours les mêmes résultats : la démo se répète à l'identique.

## Règles du simulateur

- Une étape n'est jouée que si celle dont elle dépend a réussi sur cet hôte ; sinon elle est enregistrée en `BLOCKED` (et celles qui en dépendent aussi).
- Verdict de détection : 10 % inconnu (SIEM injoignable, ne passe jamais le gate, ADR-004).
- Gate : réussi **et** non détecté. Tri : étape la plus profonde, puis production avant test.

Tests du classement : `cd Demo/simulator && npm test`.

Le jour où le Task Manager arrive, on retire ce dossier et le service `simulator` de `compose.yaml`.
