package com.global.backend.contollers;

import com.global.backend.dto.auth.AuthResponse;
import com.global.backend.dto.auth.LoginRequest;
import com.global.backend.dto.auth.RegisterRequest;
import com.global.backend.services.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;



    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        // L'AuthService génère le token comme avant
        AuthResponse response = authService.login(request);

        // Création du cookie HttpOnly
        ResponseCookie jwtCookie = ResponseCookie.from("jwt", response.getToken())
                .httpOnly(true)       // Empêche l'accès via JavaScript (protection XSS)
                .secure(false)        // Mettre à TRUE en production si vous utilisez HTTPS
                .path("/")            // Le cookie sera envoyé pour toutes les routes
                .maxAge(24 * 60 * 60) // Durée de vie en secondes (ici 1 jour)
                .sameSite("Lax")      // Protection CSRF ("Strict" si frontend et backend ont le même domaine exact)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, jwtCookie.toString()) // On injecte le cookie
                .body(response);
    }

    @GetMapping("/is-auth")
    public Map<String, Object> isAuth(Authentication authentication) {
        return Map.of(
                "authenticated", authentication != null && authentication.isAuthenticated(),
                "username", authentication != null ? authentication.getName() : null
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        ResponseCookie deleteCookie = ResponseCookie.from("jwt", "")
                .httpOnly(true)
                .secure(false)
                .path("/")
                .maxAge(0) // Détruit le cookie immédiatement
                .sameSite("Lax")
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, deleteCookie.toString())
                .body("Déconnexion réussie");
    }
}
