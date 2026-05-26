package com.global.backend.dto.receptions;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class ReceptionTable {
    private int id;
    private String user;
    private String fournisseur;
    private String numero_facture;
    private LocalDate date;
    private LocalDate upd_date;
}
