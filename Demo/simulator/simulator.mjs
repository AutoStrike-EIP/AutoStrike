// Simulateur de démo : tient le rôle du Task Manager et des agents (Server/, pas encore livré).
// Lit campaign.created, « joue » chaque étape sur chaque hôte, écrit les résultats en base,
// classe le top 5 puis annonce campaign.updated, comme le fera le vrai Task Manager.
// Rien n'est exécuté sur les hôtes : les résultats sont tirés au sort.
import amqp from "amqplib";
import pg from "pg";
import { rank } from "./rank.mjs";

const EXCHANGE = process.env.RABBITMQ_EXCHANGE ?? "autostrike.events";
const QUEUE = "demo_simulator";
const STEP_DELAY_MS = Number(process.env.STEP_DELAY_MS ?? 1500);

// shortcut: le message campaign.created ne porte pas la tactique ; à retirer quand il la portera.
const TACTICS = {
  "T1087.001": "Discovery",
  "T1552.001": "Credential Access",
  T1078: "Credential Access",
  "T1053.003": "Persistence",
};
const SUCCESS_RATE = { 1: 0.9, 2: 0.65, 3: 0.75, 4: 0.7 };

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Tirage reproductible par (hôte, étape) : un même hôte raconte la même histoire à chaque répétition.
function random(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

function play(task, host) {
  const success = random(`${host}:${task.order}:run`) < (SUCCESS_RATE[task.order] ?? 0.7);
  if (!success) return { executionStatus: "FAILED", detected: null };
  const d = random(`${host}:${task.order}:siem`);
  // 10 % : SIEM injoignable, verdict inconnu (ADR-004).
  return { executionStatus: "SUCCESS", detected: d < 0.1 ? null : d < 0.35 };
}

async function setStatus(channel, id, status) {
  await db.query("UPDATE campaigns SET status = $2, updated_at = now() WHERE id = $1", [id, status]);
  channel.publish(EXCHANGE, "campaign.updated", Buffer.from(JSON.stringify({ id })), {
    contentType: "application/json",
    persistent: true,
  });
}

async function run(channel, campaign) {
  console.log(`campagne ${campaign.id} « ${campaign.name} »`);
  await setStatus(channel, campaign.id, "RUNNING");
  const findings = [];
  for (const task of [...campaign.tasks].sort((a, b) => a.order - b.order)) {
    for (const { host, criticality } of campaign.target_hosts) {
      // Étape non jouée (BLOCKED) si celle dont elle dépend n'a pas réussi sur cet hôte.
      const parent = findings.find((f) => f.stepOrder === task.depends_on && f.host === host);
      const blocked = task.depends_on && parent?.executionStatus !== "SUCCESS";
      if (!blocked) await sleep(STEP_DELAY_MS);
      const result = blocked ? { executionStatus: "BLOCKED", detected: null } : play(task, host);
      const finding = { stepOrder: task.order, host, criticality, ...result };
      findings.push(finding);
      await db.query(
        `INSERT INTO findings (id, campaign_id, step_order, technique, tactic, host,
                               execution_status, detected, executed_at)
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, now())
         ON CONFLICT (campaign_id, step_order, host) DO NOTHING`,
        [campaign.id, task.order, task.technique, TACTICS[task.technique] ?? "Unknown", host,
          finding.executionStatus, finding.detected],
      );
      console.log(`  ${task.technique} sur ${host} : ${finding.executionStatus}, détecté=${finding.detected}`);
      await setStatus(channel, campaign.id, "RUNNING");
    }
  }
  const ranks = rank(findings);
  for (const f of findings) {
    const position = ranks.get(`${f.stepOrder}:${f.host}`);
    if (!position) continue;
    await db.query(
      "UPDATE findings SET priority_rank = $4 WHERE campaign_id = $1 AND step_order = $2 AND host = $3",
      [campaign.id, f.stepOrder, f.host, position],
    );
  }
  await setStatus(channel, campaign.id, "SUCCESS");
}

const connection = await amqp.connect(process.env.RABBITMQ_URL ?? "amqp://guest:guest@localhost");
const channel = await connection.createChannel();
// Déclaration identique à celle du Back-end et du serveur Rust : topic, durable.
await channel.assertExchange(EXCHANGE, "topic", { durable: true });
await channel.assertQueue(QUEUE, { durable: true });
await channel.bindQueue(QUEUE, EXCHANGE, "campaign.created");
await channel.prefetch(1);
console.log(`simulateur prêt, en écoute sur ${QUEUE}`);

channel.consume(QUEUE, async (message) => {
  let campaign;
  try {
    campaign = JSON.parse(message.content.toString()).campaign;
    await run(channel, campaign);
    channel.ack(message);
  } catch (error) {
    console.error("campagne en échec", error);
    if (campaign?.id) await setStatus(channel, campaign.id, "FAILED").catch(() => {});
    channel.nack(message, false, false);
  }
});
