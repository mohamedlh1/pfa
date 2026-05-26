package com.global.backend.entitys;


import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Data
public class VenteArticle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    @ManyToOne
    private Vente vente;
    @ManyToOne
    private Article article;
    private BigDecimal prix_ht;
    private int qte;
    private BigDecimal tva;
    private BigDecimal remise;
    private BigDecimal marge;
    private BigDecimal total_ttc;
}
