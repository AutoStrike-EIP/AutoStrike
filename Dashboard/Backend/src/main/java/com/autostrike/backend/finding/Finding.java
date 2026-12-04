package com.autostrike.backend.finding;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * Résultat d'une étape de scénario sur un hôte. Écrit par le Task Manager ; le Back-end ne fait que
 * le lire (docs/ARCHITECTURE.md).
 */
@Entity
@Table(name = "findings")
public class Finding {

  @Id private UUID id;

  @Column(name = "campaign_id", nullable = false)
  private UUID campaignId;

  @Column(name = "step_order", nullable = false)
  private int stepOrder;

  @Column(nullable = false, length = 16)
  private String technique;

  @Column(nullable = false, length = 32)
  private String tactic;

  @Column(nullable = false)
  private String host;

  @Column(name = "execution_status", nullable = false, length = 16)
  private String executionStatus;

  private Boolean detected;

  @Column(name = "priority_rank")
  private Integer priorityRank;

  @Column(name = "executed_at", nullable = false)
  private Instant executedAt;

  protected Finding() {}

  public Finding(
      UUID campaignId,
      int stepOrder,
      String technique,
      String tactic,
      String host,
      String executionStatus,
      Boolean detected,
      Integer priorityRank,
      Instant executedAt) {
    this.id = UUID.randomUUID();
    this.campaignId = campaignId;
    this.stepOrder = stepOrder;
    this.technique = technique;
    this.tactic = tactic;
    this.host = host;
    this.executionStatus = executionStatus;
    this.detected = detected;
    this.priorityRank = priorityRank;
    this.executedAt = executedAt;
  }

  public UUID getCampaignId() {
    return campaignId;
  }

  public int getStepOrder() {
    return stepOrder;
  }

  public String getTechnique() {
    return technique;
  }

  public String getTactic() {
    return tactic;
  }

  public String getHost() {
    return host;
  }

  public String getExecutionStatus() {
    return executionStatus;
  }

  public Boolean getDetected() {
    return detected;
  }

  public Integer getPriorityRank() {
    return priorityRank;
  }

  public Instant getExecutedAt() {
    return executedAt;
  }
}
