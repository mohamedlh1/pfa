package com.global.backend.entitys;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;


@Entity
@Data
public class Client {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @NotBlank(message = "le nom et prenom Obligatoire")
    private String nom_prenom;

    @NotBlank(message = "Télèphone Obligatoire")
    private String phone;
    private String email;
    private String adresse;

    @OneToMany(mappedBy = "client")
    @JsonIgnore
    private List<Vente> vente;
}
