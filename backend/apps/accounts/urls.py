from django.urls import path

from .views import current_user, session_login, session_logout

urlpatterns = [
    path("login/", session_login, name="auth-login"),
    path("logout/", session_logout, name="auth-logout"),
    path("me/", current_user, name="auth-me"),
]
