package com.global.backend.repositorys;

import com.global.backend.entitys.Reception;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;

@Repository
public interface ReceptionRepo extends JpaRepository<Reception, Integer> {
    long countByStatusTrue();

    @Query("SELECT r FROM Reception r " +
            "WHERE (:search IS NULL OR TRIM(:search) = '' OR LOWER(r.numero_facture) LIKE LOWER(CONCAT('%', :search, '%'))) " +
            "AND (:fournisseurId = 0 OR r.fournisseur.id = :fournisseurId) " +
            "AND (:dateDebut IS NULL OR r.date >= :dateDebut) " +
            "AND (:dateFin IS NULL OR r.date <= :dateFin) " +
            "AND r.status = true")
    Page<Reception> findAllFiltered(@Param("search") String search,
                                    @Param("fournisseurId") int fournisseurId,
                                    @Param("dateDebut") LocalDate dateDebut,
                                    @Param("dateFin") LocalDate dateFin,
                                    Pageable pageable);
}
