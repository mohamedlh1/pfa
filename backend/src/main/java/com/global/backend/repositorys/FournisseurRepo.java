package com.global.backend.repositorys;

import com.global.backend.entitys.Fournisseur;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface FournisseurRepo extends JpaRepository<Fournisseur, Integer> {
    @Query("SELECT f FROM Fournisseur f " +
            "WHERE (:search IS NULL OR TRIM(:search) = '' " +
            "OR LOWER(f.nom_res) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(f.phone_res) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(f.nom_so) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(f.phone_so) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(f.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Fournisseur> findAllBySearch(@Param("search") String search, Pageable pageable);
}
