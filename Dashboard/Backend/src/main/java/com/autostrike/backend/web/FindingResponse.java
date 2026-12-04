package com.autostrike.backend.web;

import com.autostrike.backend.finding.Finding;
import java.time.Instant;

/** Forme attendue par le Dashboard ({@code Finding} dans Dashboard/Frontend/src/lib/types.ts). */
public record FindingResponse(
    int stepOrder,
    String technique,
    String tactic,
    String host,
    String executionStatus,
    Boolean detected,
    Integer priorityRank,
    Instant executedAt) {

  public static FindingResponse from(Finding finding) {
    return new FindingResponse(
        finding.getStepOrder(),
        finding.getTechnique(),
        finding.getTactic(),
        finding.getHost(),
        finding.getExecutionStatus(),
        finding.getDetected(),
        finding.getPriorityRank(),
        finding.getExecutedAt());
  }
}
