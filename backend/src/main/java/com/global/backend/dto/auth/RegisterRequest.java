package com.global.backend.dto.auth;

import com.global.backend.entitys.UserRole;
import lombok.Data;

@Data
public class RegisterRequest {
    private String nom_prenom;
    private String phone;
    private String username;
    private String password;
    private UserRole role;
}
