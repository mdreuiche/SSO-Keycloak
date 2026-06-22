from rest_framework import permissions, generics
from .serializers import UserSerializer
from .permissions import IsAdmin
from rest_framework.views import APIView
from rest_framework.response import Response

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
    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get_queryset(self):
        return self.request.user.__class__.objects.filter(profile__keycloak_sub__isnull=False)        

class AdminPingView(APIView):
    """GET /api/auth/admin/ping/ -> endpoint de démonstration réservé au rôle "admin".
 
    Sert uniquement à vérifier que le contrôle d'accès basé sur les rôles
    Keycloak fonctionne correctement :
    - utilisateur sans rôle "admin" -> 403 Forbidden
    - utilisateur avec le rôle "admin" -> 200 OK
    """
    permission_classes = [permissions.IsAuthenticated, IsAdmin]
 
    def get(self, request):
        return Response({
            "message": f"Bienvenue {request.user.username}, vous avez accès à cette ressource réservée aux administrateurs.",
            "roles": getattr(request.user, "keycloak_roles", []),
        })
 