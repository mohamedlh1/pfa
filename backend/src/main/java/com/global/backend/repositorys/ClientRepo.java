package com.global.backend.repositorys;

import com.global.backend.entitys.Client;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ClientRepo extends JpaRepository<Client, Integer> {
    @Query("SELECT c FROM Client c " +
            "WHERE (:search IS NULL OR TRIM(:search) = '' " +
            "OR LOWER(c.nom_prenom) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(c.phone) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(c.email) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Client> findAllBySearch(@Param("search") String search, Pageable pageable);
}
