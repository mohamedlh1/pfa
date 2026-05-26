package com.global.backend.dto;

import com.global.backend.entitys.Client;
import com.global.backend.entitys.User;
import com.global.backend.entitys.VenteArticle;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class VenteDto {
    private User user;
    private Client client;
    private LocalDate date;
    private LocalDate upd_date;
    private List<VenteArticle> venteArticles;
}
