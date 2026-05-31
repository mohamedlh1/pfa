package com.global.backend.repositorys;

import com.global.backend.entitys.Vente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
public interface VenteRepo extends JpaRepository<Vente, Integer> {
    long countByStatusTrue();

    @Query("SELECT v FROM Vente v " +
            "WHERE (:search IS NULL OR TRIM(:search) = '' " +
            "OR LOWER(v.client.nom_prenom) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(v.client.phone) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "OR LOWER(v.client.email) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:clientId = 0 OR v.client.id = :clientId) " +
            "AND (:dateDebut IS NULL OR v.date >= :dateDebut) " +
            "AND (:dateFin IS NULL OR v.date <= :dateFin) " +
            "AND v.status = true")
    Page<Vente> findAllFiltered(@Param("search") String search,
                                @Param("clientId") int clientId,
                                @Param("dateDebut") LocalDate dateDebut,
                                @Param("dateFin") LocalDate dateFin,
                                Pageable pageable);
}
