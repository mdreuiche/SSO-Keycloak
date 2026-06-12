from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import status, generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from .serializers import SignUpSerializer, LoginSerializer, UserSerializer

# def get_tokens_for_user(user):
#     from rest_framework_simplejwt.tokens import RefreshToken
#     refresh = RefreshToken.for_user(user)
#     return {
#         'refresh': str(refresh),
#         'access': str(refresh.access_token),
#     }

# class SignUpView(generics.CreateAPIView):
#     """POST /api/auth/signup/  -> create a new user account."""
#     queryset = User.objects.all()
#     serializer_class = SignUpSerializer
#     permission_classes = [permissions.AllowAny]

#     def create(self, request, *args, **kwargs):
#         serializer = self.get_serializer(data=request.data)
#         serializer.is_valid(raise_exception=True)
#         user = serializer.save()
#         tokens = get_tokens_for_user(user)
#         return Response(
#             {
#                 "detail": "Compte créé avec succès.",
#                 **tokens,
#                 "user": UserSerializer(user).data,
#             },
#             status=status.HTTP_201_CREATED,
#         )


# class LoginView(APIView):
#     """POST /api/auth/login/  -> authenticate and return a token."""
#     permission_classes = [permissions.AllowAny]

#     def post(self, request):
#         serializer = LoginSerializer(data=request.data)
#         serializer.is_valid(raise_exception=True)

#         user = authenticate(
#             request,
#             username=serializer.validated_data['username'],
#             password=serializer.validated_data['password'],
#         )

#         if user is None:
#             return Response(
#                 {"detail": "Nom d'utilisateur ou mot de passe incorrect."},
#                 status=status.HTTP_401_UNAUTHORIZED,
#             )

#         tokens = get_tokens_for_user(user)
#         return Response({
#             "detail": f"Bienvenue {user.username}!",
#             **tokens,
#             "user": UserSerializer(user).data,
#         })


# class LogoutView(APIView):
#     """POST /api/auth/logout/  -> delete the auth token."""
#     permission_classes = [permissions.IsAuthenticated]

#     def post(self, request):
#         refresh_token = request.data.get("refresh")
#         if not refresh_token:
#             return Response(
#                 {"detail": "Refresh token requis."},
#                 status=status.HTTP_400_BAD_REQUEST,
#             )
#         try:
#             token = RefreshToken(refresh_token)
#             token.blacklist()
#         except TokenError:
#             return Response(
#                 {"detail": "Token invalide ou déjà noirci."},
#                 status=status.HTTP_400_BAD_REQUEST,
#             )
#         return Response({"detail": "Déconnexion réussie."}, status=status.HTTP_200_OK)


# class ProfileView(generics.RetrieveUpdateAPIView):
#     """GET/PATCH /api/auth/profile/  -> current user's info."""
#     serializer_class = UserSerializer
#     permission_classes = [permissions.IsAuthenticated]

#     def get_object(self):
#         return self.request.user

class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({
            "username": request.user.username,
            "email": request.user.email,
        })
