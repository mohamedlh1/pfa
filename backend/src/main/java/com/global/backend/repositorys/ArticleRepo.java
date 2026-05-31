package com.global.backend.repositorys;

import com.global.backend.entitys.Article;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ArticleRepo extends JpaRepository<Article, Integer> {
    Boolean existsByCategorieId(Integer id);

    long countByStatusTrue();

    long countByStatusTrueAndQteGreaterThan(int qte);

    long countByStatusTrueAndQteLessThanEqual(int qte);

    @Modifying
    @Query("UPDATE Article a SET a.status= :status WHERE a.id = :id")
    void updateStatus(int id,boolean status);


    @Query("SELECT a FROM Article a " +
            "WHERE (:search is null OR a.designation like :search) " +
            "AND (:available=false OR a.qte > 0) " +
            "AND (:categorieId = 0 OR a.categorie.id = :categorieId) " +
            "AND a.status=true")
    Page<Article> findAllArticles(@Param("search") String search,
                                  @Param("available") Boolean available,
                                  @Param("categorieId") int categorieId,
                                  Pageable pageable);
}
