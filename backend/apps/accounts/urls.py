from django.urls import path

from .views import current_user, session_login, session_logout, session_register

urlpatterns = [
    path("login/", session_login, name="auth-login"),
    path("register/", session_register, name="auth-register"),
    path("logout/", session_logout, name="auth-logout"),
    path("me/", current_user, name="auth-me"),
]
