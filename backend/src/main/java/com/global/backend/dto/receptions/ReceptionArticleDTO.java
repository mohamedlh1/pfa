package com.global.backend.dto.receptions;


import com.global.backend.entitys.Article;
import com.global.backend.entitys.Reception;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ReceptionArticleDTO {
    private int receptionId;
    private int articleId;
    private BigDecimal prix_ht;
    private int qte;
    private BigDecimal tva;
    private BigDecimal remise;
    private BigDecimal marge;
}
