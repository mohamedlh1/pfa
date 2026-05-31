package com.global.backend.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardVenteRes {
    private int id;
    private String client;
    private String user;
    private LocalDate date;
    private BigDecimal total_ttc;
    private int lignes;
}
