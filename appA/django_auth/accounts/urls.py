from django.urls import path
from . import views

urlpatterns = [
    # path('signup/', views.SignUpView.as_view(), name='api-signup'),
    # path('login/', views.LoginView.as_view(), name='api-login'),
    # path('logout/', views.LogoutView.as_view(), name='api-logout'),
    path('profile/', views.ProfileView.as_view(), name='api-profile'),
    path('users/', views.UserListView.as_view(), name='api-users'),
    path('admin/ping/', views.AdminPingView.as_view(), name='api-admin-ping'),
]
