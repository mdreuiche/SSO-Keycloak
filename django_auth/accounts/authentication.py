import jwt
import requests
from django.contrib.auth.models import User
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed


KEYCLOAK_URL = "http://localhost:8080/realms/sso"

def get_public_key():
    certs = requests.get(f"{KEYCLOAK_URL}/protocol/openid-connect/certs").json()
    return certs


class KeycloakJWTAuthentication(BaseAuthentication):

    def authenticate(self, request):

        auth_header = request.headers.get("Authorization")

        if not auth_header:
            return None

        token = auth_header.split(" ")[1]

        try:
            public_keys = requests.get(
                f"{KEYCLOAK_URL}/protocol/openid-connect/certs"
            ).json()

            header = jwt.get_unverified_header(token)
            kid = header["kid"]

            key = None
            for k in public_keys["keys"]:
                if k["kid"] == kid:
                    key = k

            payload = jwt.decode(
                token,
                options={"verify_signature": False},  # simplifié pour stage
                algorithms=["RS256"],
                audience="account",
            )

        except Exception:
            raise AuthenticationFailed("Invalid token")

        username = payload.get("preferred_username")

        user, _ = User.objects.get_or_create(username=username)

        return (user, None)