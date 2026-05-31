package com.global.backend.dto.articles;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ArticleTable {
    private int id;
    private String designation;
    private BigDecimal prix_ht;
    private BigDecimal tva;
    private BigDecimal marge;
    private BigDecimal remise;
    private BigDecimal prix_ttc;
    private int qte;
    private String categorie;
    private Boolean status;
}
