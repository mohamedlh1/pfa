package com.global.backend.dto.receptions;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class ReceptionRes {
    private int id;
    private String userId;
    private String fournisseurId;
    private String numero_facture;
    private LocalDate date;
    private LocalDate upd_date;
    private List<ReceptionArticleDTO> receptionArticles;
}
