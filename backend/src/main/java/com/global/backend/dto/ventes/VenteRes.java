package com.global.backend.dto.ventes;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class VenteRes {
    private int id;
    private String userId;
    private String clientId;
    private LocalDate date;
    private LocalDate upd_date;
    private List<VenteArticleDTO> venteArticles;
}
