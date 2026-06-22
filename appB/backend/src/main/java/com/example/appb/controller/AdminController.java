package com.example.appb.controller;

import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * Endpoints de démonstration réservés aux utilisateurs ayant le rôle realm
 * Keycloak "admin" (-> autorité Spring "ROLE_ADMIN", voir KeycloakRoleConverter).
 *
 * L'accès est filtré au niveau de SecurityConfig
 * (.requestMatchers("/api/admin/**").hasRole("ADMIN")) : un utilisateur sans
 * ce rôle reçoit directement un 403 Forbidden, sans même atteindre ce code.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/ping")
    public Map<String, Object> ping(JwtAuthenticationToken authentication) {
        return Map.of(
                "message", "Bienvenue " + authentication.getName()
                        + ", vous avez accès à cette ressource réservée aux administrateurs.",
                "roles", authentication.getAuthorities().stream()
                        .map(Object::toString)
                        .toList()
        );
    }
}