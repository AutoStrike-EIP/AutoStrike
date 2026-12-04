package com.autostrike.backend.finding;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface FindingRepository extends JpaRepository<Finding, UUID> {

  /** Liste priorisée d'abord (rang croissant), puis le reste dans l'ordre du scénario. */
  @Query(
      "select f from Finding f where f.campaignId = :campaignId"
          + " order by case when f.priorityRank is null then 1 else 0 end, f.priorityRank,"
          + " f.host, f.stepOrder")
  List<Finding> findForCampaign(UUID campaignId);
}
