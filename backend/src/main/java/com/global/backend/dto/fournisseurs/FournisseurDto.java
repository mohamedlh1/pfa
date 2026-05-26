package com.global.backend.dto.fournisseurs;

import lombok.Data;

@Data
public class FournisseurDto {
    private String nom_res;
    private String phone_res;
    private String nom_so;
    private String phone_so;
    private String email;
    private String adresse;
    private String ville;
}
