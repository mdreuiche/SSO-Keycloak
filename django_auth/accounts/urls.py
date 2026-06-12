from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # path('signup/', views.SignUpView.as_view(), name='api-signup'),
    # path('login/', views.LoginView.as_view(), name='api-login'),
    # path('logout/', views.LogoutView.as_view(), name='api-logout'),
    path('profile/', views.ProfileView.as_view(), name='api-profile'),
    path('refresh/', TokenRefreshView.as_view(), name='api-refresh'),
]
