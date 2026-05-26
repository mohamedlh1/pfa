package com.global.backend.entitys;


import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;

@Entity
@Data
public class Article {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    private String designation;
    private BigDecimal prix_ht;
    private BigDecimal tva;
    private BigDecimal marge;
    private BigDecimal remise;
    private BigDecimal prix_ttc;
    private int qte;

    @ManyToOne
    @JoinColumn(name = "id_categorie")
    private Categorie categorie;

    private Boolean status=true;
}
