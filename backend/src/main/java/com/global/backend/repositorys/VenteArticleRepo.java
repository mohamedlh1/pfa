package com.global.backend.repositorys;

import com.global.backend.entitys.VenteArticle;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;

@Repository
public interface VenteArticleRepo extends JpaRepository<VenteArticle, Integer> {
    @Query("SELECT COALESCE(SUM(va.total_ttc), 0) FROM VenteArticle va WHERE va.vente.status = true")
    BigDecimal sumTotalTtcByActiveVentes();
}
