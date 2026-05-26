package com.global.backend.dto.users;


import com.global.backend.entitys.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserReq {
    private String username;
    private String nom_prenom;
    private String phone;
    private UserRole role;
    private String password;
}
