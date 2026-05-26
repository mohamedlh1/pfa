package com.global.backend.entitys;


import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Entity
@Data
public class ReceptionArticle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    @ManyToOne
    private Reception reception;
    @ManyToOne
    private Article article;
    private BigDecimal prix_ht;
    private int qte;
    private BigDecimal tva;
    private BigDecimal remise;
    private BigDecimal marge;
}
