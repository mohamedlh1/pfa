package com.global.backend.services;

import com.global.backend.dto.auth.AuthResponse;
import com.global.backend.dto.auth.LoginRequest;
import com.global.backend.dto.auth.RegisterRequest;
import com.global.backend.dto.users.UserRes;
import com.global.backend.entitys.User;
import com.global.backend.entitys.UserRole;
import com.global.backend.repositorys.UserRepo;
import com.global.backend.security.CustomUserDetailsService;
import com.global.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final UserService userService;


    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String token = jwtService.generateToken(userDetails);
        UserRes user = userService.toRes(userService.findByUsername(request.getUsername()));
        return new AuthResponse(token, "Bearer", request.getUsername(), "connexion reussie", user);
    }
}
