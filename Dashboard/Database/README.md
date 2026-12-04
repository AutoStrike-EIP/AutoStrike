# AutoStrike — Base de données

PostgreSQL : stockage permanent des utilisateurs, campagnes, tâches et rapports
(voir `docs/ARCHITECTURE.md`).

## Lancer la base en local

```bash
docker compose up -d
```

Base `autostrike` sur `localhost:5432`, utilisateur et mot de passe `autostrike`
(identifiants de développement uniquement).

## Schéma

Le schéma est versionné par des migrations Flyway, appliquées au démarrage du Back-end :
`../Backend/src/main/resources/db/migration`. Toute évolution du schéma = une nouvelle
migration `V<n>__<description>.sql`, jamais la modification d'une migration existante.

| Table | Écrite par | Contenu |
|---|---|---|
| `campaigns` | Back-end (création), Task Manager (statut) | Une campagne lancée depuis le Dashboard |
| `campaign_targets` | Back-end | Hôtes ciblés par une campagne et leur criticité métier |
| `findings` | Task Manager (écriture), Back-end (lecture) | Résultat de chaque étape sur chaque hôte : exécution, détection (`NULL` = SIEM injoignable), rang dans la liste priorisée (1 à 5, `NULL` hors liste). Unique par (campagne, étape, hôte) pour qu'un message relivré ne crée pas de doublon |

Le Back-end expose `GET /scenarios/{id}/findings` (liste priorisée en tête, puis le détail).

RabbitMQ n'est pas ici : il se lance depuis `Broker/` (branche serveur, PR #23).
