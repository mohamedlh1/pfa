package com.global.backend.dto.articles;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
@Data
public class ArticleReq {
    private int id;
    @NotBlank(message = "Le champ designation est obligatoire")
    private String designation;
    private BigDecimal prix_ht;
    private BigDecimal tva;
    private BigDecimal marge;
    private BigDecimal remise;
    private BigDecimal prix_ttc;
    private int qte;
    private int categorieId;
    private Boolean status;
}
