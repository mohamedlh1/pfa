package com.global.backend.dto.ventes;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class VenteReq {
    private int userId;
    private int clientId;
    private LocalDate date;
    private LocalDate upd_date;
    private List<VenteArticleDTO> venteArticles;
}
