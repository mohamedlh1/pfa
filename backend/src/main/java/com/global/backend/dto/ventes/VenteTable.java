package com.global.backend.dto.ventes;

import lombok.Data;

import java.time.LocalDate;

@Data
public class VenteTable {
    private int id;
    private String user;
    private String client;
    private LocalDate date;
    private LocalDate upd_date;
}
