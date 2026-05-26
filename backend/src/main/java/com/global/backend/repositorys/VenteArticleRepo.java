package com.global.backend.repositorys;

import com.global.backend.entitys.VenteArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VenteArticleRepo extends JpaRepository<VenteArticle, Integer> {
}
