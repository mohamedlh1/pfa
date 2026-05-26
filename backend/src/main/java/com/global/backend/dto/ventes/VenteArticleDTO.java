package com.global.backend.dto.ventes;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class VenteArticleDTO {
    private int venteId;
    private int articleId;
    private BigDecimal prix_ht;
    private int qte;
    private BigDecimal tva;
    private BigDecimal remise;
    private BigDecimal marge;
    private BigDecimal total_ttc;
}
