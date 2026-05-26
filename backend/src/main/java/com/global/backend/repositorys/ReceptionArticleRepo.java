package com.global.backend.repositorys;

import com.global.backend.entitys.ReceptionArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReceptionArticleRepo extends JpaRepository<ReceptionArticle, Integer> {
}
