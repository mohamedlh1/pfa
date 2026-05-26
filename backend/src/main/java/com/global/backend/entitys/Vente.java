package com.global.backend.entitys;


import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Entity
@Data
public class Vente {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;
    @JoinColumn(name = "add_by")
    @ManyToOne
    private User user;
    @ManyToOne
    private Client client;
    private LocalDate date;
    private LocalDate upd_date;

    @OneToMany(mappedBy = "vente", cascade = CascadeType.ALL)
    private List<VenteArticle> venteArticles;

    private Boolean status=true;
}
