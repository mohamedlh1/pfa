package com.global.backend.entitys;


import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Entity
@Data
public class Reception {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    @JoinColumn(name = "add_by")
    @ManyToOne
    private User user;
    @ManyToOne
    private Fournisseur fournisseur;
    private String numero_facture;

    private LocalDate date;
    private LocalDate upd_date;

    @OneToMany(mappedBy = "reception", cascade = CascadeType.ALL)
    private List<ReceptionArticle> receptionArticles;

    private Boolean status=true;
}
