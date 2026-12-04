-- Résultats d'une campagne : une ligne par (étape, hôte). Écrite par le Task Manager
-- (exécution, verdict de détection, rang), lue par le Back-end (tickets #15 et #20).
CREATE TABLE findings (
    id               UUID PRIMARY KEY,
    campaign_id      UUID         NOT NULL REFERENCES campaigns (id) ON DELETE CASCADE,
    step_order       INTEGER      NOT NULL,
    technique        VARCHAR(16)  NOT NULL,
    tactic           VARCHAR(32)  NOT NULL,
    host             VARCHAR(255) NOT NULL,
    execution_status VARCHAR(16)  NOT NULL, -- SUCCESS | FAILED | BLOCKED | TIMEOUT
    -- NULL : SIEM injoignable, détection inconnue ; un tel résultat ne passe jamais le gate (ADR-004).
    detected         BOOLEAN,
    -- Rang dans la liste priorisée (1 à 5, ADR-006) ; NULL hors liste.
    priority_rank    INTEGER,
    executed_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    -- Un résultat relivré par RabbitMQ (at-least-once) ne crée pas de doublon.
    UNIQUE (campaign_id, step_order, host)
);
CREATE INDEX findings_campaign_idx ON findings (campaign_id);
