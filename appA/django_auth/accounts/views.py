from rest_framework import permissions, generics
from .serializers import UserSerializer


class ProfileView(generics.RetrieveAPIView):
    """GET /api/auth/profile/ -> informations du compte de l'utilisateur courant.

    L'utilisateur est résolu (et créé si besoin) par KeycloakJWTAuthentication
    à partir du token Keycloak fourni dans le header Authorization.
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

class UserListView(generics.ListAPIView):
    """GET /api/auth/users/ -> liste des utilisateurs connus par l'API.

    L'utilisateur est résolu (et créé si besoin) par KeycloakJWTAuthentication
    à partir du token Keycloak fourni dans le header Authorization.
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.request.user.__class__.objects.filter(profile__keycloak_sub__isnull=False)        
