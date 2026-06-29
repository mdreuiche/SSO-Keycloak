package com.example.appb.controller;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProfileController {

    /**
     * GET /api/profile
     *
     * Endpoint protégé : nécessite un Bearer token JWT valide émis par Keycloak.
     * Les informations utilisateur sont extraites directement des claims du token
     * (aucune base de données locale n'est nécessaire pour cette démo).
     */
    @GetMapping("/profile")
    public Map<String, Object> profile(JwtAuthenticationToken authentication) {
        Jwt jwt = authentication.getToken();

        Map<String, Object> response = new HashMap<>();
        response.put("username", jwt.getClaimAsString("preferred_username"));
        response.put("email", jwt.getClaimAsString("email"));
        response.put("first_name", jwt.getClaimAsString("given_name"));
        response.put("last_name", jwt.getClaimAsString("family_name"));
        response.put("roles", authentication.getAuthorities());
        response.put("message", "Profil récupéré depuis l'API Spring Boot de l'Application B");

        return response;
    }
}
