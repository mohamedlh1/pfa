package com.global.backend.dto;

import com.global.backend.entitys.Article;
import com.global.backend.entitys.Vente;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class VenteArticleDto {
    private Vente vente;
    private Article article;
    private BigDecimal prix_ht;
    private int qte;
    private BigDecimal tva;
    private BigDecimal remise;
    private BigDecimal marge;
    private BigDecimal total_ttc;
}
