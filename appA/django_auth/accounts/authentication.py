import jwt
from jwt import PyJWKClient
from django.conf import settings
from django.contrib.auth.models import User
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from .models import UserProfile


ISSUER = f"{settings.KEYCLOAK_URL}/realms/{settings.KEYCLOAK_REALM}"
JWKS_URL = f"{ISSUER}/protocol/openid-connect/certs"

# Le client JWKS met en cache les clés publiques et les rafraîchit
# automatiquement si un "kid" inconnu est rencontré.
_jwk_client = PyJWKClient(JWKS_URL, cache_keys=True, lifespan=3600)


class KeycloakJWTAuthentication(BaseAuthentication):
    """
    Authentifie les requêtes via un access token JWT émis par Keycloak.

    La signature, l'émetteur (issuer) et l'audience du token sont vérifiés
    à partir du endpoint JWKS du realm Keycloak.
    """

    def authenticate(self, request):
        auth_header = request.headers.get("Authorization")

        if not auth_header or not auth_header.startswith("Bearer "):
            return None

        token = auth_header.split(" ", 1)[1].strip()

        try:
            signing_key = _jwk_client.get_signing_key_from_jwt(token)
            payload = jwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256"],
                audience=settings.KEYCLOAK_AUDIENCE,
                issuer=ISSUER,
            )
        except jwt.PyJWTError as exc:
            raise AuthenticationFailed(f"Token Keycloak invalide : {exc}")

        username = payload.get("preferred_username")
        if not username:
            raise AuthenticationFailed("Le token ne contient pas 'preferred_username'.")

        sub = payload.get("sub")
        user, created = User.objects.get_or_create(username=username)

        updated = False
        email = payload.get("email")
        if email and user.email != email:
            user.email = email
            updated = True

        given_name = payload.get("given_name")
        if given_name and user.first_name != given_name:
            user.first_name = given_name
            updated = True

        family_name = payload.get("family_name")
        if family_name and user.last_name != family_name:
            user.last_name = family_name
            updated = True

        if created or updated:
            user.save()

        # Marque ce compte comme provenant de Keycloak en enregistrant son
        # identifiant unique ("sub"). Permet de distinguer les comptes gérés
        # par Keycloak des comptes locaux préexistants.
        if sub:
            profile, _ = UserProfile.objects.get_or_create(user=user)
            if profile.keycloak_sub != sub:
                profile.keycloak_sub = sub
                profile.save(update_fields=["keycloak_sub"])
                
        # Attache la liste des rôles realm Keycloak (claim "realm_access.roles")
        # à l'instance utilisateur, pour que les classes de permission DRF
        # (ex: IsAdmin) puissent les lire via request.user.keycloak_roles.
        # Ceci n'est PAS persisté en base : c'est valable pour la durée de
        # cette requête uniquement, et reflète toujours l'état actuel du token.
        user.keycloak_roles = payload.get("realm_access", {}).get("roles", [])

        return (user, token)
