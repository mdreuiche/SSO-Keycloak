package com.example.appb.config;

import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;

/**
 * Vérifie que le claim "aud" du token contient l'audience attendue
 * (généralement le client_id Keycloak de cette application, ex: "appB").
 *
 * Sans cette vérification, un token valide émis pour une AUTRE application
 * du même realm Keycloak (ex: appA) serait accepté ici aussi, puisque la
 * signature, l'issuer et l'expiration seraient corrects. C'est ce qu'on
 * appelle une "confusion d'audience".
 */
public class AudienceValidator implements OAuth2TokenValidator<Jwt> {

    private static final OAuth2Error ERROR = new OAuth2Error(
            "invalid_token",
            "Le token ne contient pas l'audience attendue pour cette application.",
            null
    );

    private final String expectedAudience;

    public AudienceValidator(String expectedAudience) {
        this.expectedAudience = expectedAudience;
    }

    @Override
    public OAuth2TokenValidatorResult validate(Jwt jwt) {
        if (jwt.getAudience() != null && jwt.getAudience().contains(expectedAudience)) {
            return OAuth2TokenValidatorResult.success();
        }
        return OAuth2TokenValidatorResult.failure(ERROR);
    }
}