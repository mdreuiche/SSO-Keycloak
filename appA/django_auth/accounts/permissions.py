from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    """
    Autorise uniquement les utilisateurs dont le token Keycloak contient
    le rôle realm "admin" (claim "realm_access.roles").

    Implique IsAuthenticated : si l'utilisateur n'est pas authentifié,
    request.user.keycloak_roles n'existe pas et has_permission renvoie False.
    """
    message = "Cette ressource nécessite le rôle 'admin'."

    def has_permission(self, request, view):
        roles = getattr(request.user, "keycloak_roles", None)
        if roles is None:
            return False
        return "admin" in (role.lower() for role in roles)