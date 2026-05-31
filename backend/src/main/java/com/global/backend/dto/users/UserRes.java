package com.global.backend.dto.users;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRes {
    private int id;
    private String username;
    private String nom_prenom;
    private String phone;
    private String role;
    private Boolean status;
}
