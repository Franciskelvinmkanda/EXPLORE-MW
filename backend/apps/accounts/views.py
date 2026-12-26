"""First-party session authentication endpoints."""

import json

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_http_methods, require_POST


def _error(code, message, status):
    return JsonResponse(
        {"error": {"code": code, "message": message}},
        status=status,
    )


def _user_payload(user):
    return {
        "id": str(user.pk),
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
    }


def _read_json(request):
    try:
        payload = json.loads(request.body)
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None
    return payload if isinstance(payload, dict) else None


@csrf_protect
@require_POST
def session_login(request):
    """Authenticate an account and establish a rotated Django session."""
    payload = _read_json(request)
    if payload is None:
        return _error("invalid_request", "Submit a valid JSON object.", 400)

    email = payload.get("email")
    password = payload.get("password")
    if not isinstance(email, str) or not isinstance(password, str):
        return _error("invalid_request", "Email and password are required.", 400)

    user = authenticate(
        request,
        username=email.strip().lower(),
        password=password,
    )
    if user is None:
        return _error("invalid_credentials", "Email or password is incorrect.", 401)

    login(request, user)
    return JsonResponse({"user": _user_payload(user)})


@csrf_protect
@require_POST
def session_logout(request):
    """End the current session and clear its server-side session data."""
    if not request.user.is_authenticated:
        return _error("authentication_required", "Authentication is required.", 401)

    logout(request)
    return HttpResponse(status=204)


@csrf_protect
@require_http_methods(["GET", "PATCH"])
def current_user(request):
    """Read or update the authenticated user's permitted profile fields."""
    if not request.user.is_authenticated:
        return _error("authentication_required", "Authentication is required.", 401)

    if request.method == "GET":
        return JsonResponse({"user": _user_payload(request.user)})

    payload = _read_json(request)
    if payload is None:
        return _error("invalid_request", "Submit a valid JSON object.", 400)

    allowed_fields = {"first_name", "last_name"}
    if set(payload) - allowed_fields:
        return _error("invalid_fields", "Only first_name and last_name can be updated.", 400)

    for field in allowed_fields.intersection(payload):
        value = payload[field]
        if not isinstance(value, str):
            return _error("invalid_field", f"{field} must be text.", 400)
        if len(value) > 150:
            return _error("invalid_field", f"{field} cannot exceed 150 characters.", 400)
        setattr(request.user, field, value.strip())

    request.user.save(update_fields=list(allowed_fields.intersection(payload)))
    return JsonResponse({"user": _user_payload(request.user)})


@csrf_protect
@require_POST
def session_register(request):
    """Create an email-based account and establish its first session."""
    from .models import User

    payload = _read_json(request)
    if payload is None:
        return _error("invalid_request", "Submit a valid JSON object.", 400)

    email = payload.get("email")
    password = payload.get("password")
    if not isinstance(email, str) or not isinstance(password, str):
        return _error("invalid_request", "Email and password are required.", 400)

    normalized_email = email.strip().lower()
    try:
        validate_email(normalized_email)
    except ValidationError:
        return _error("invalid_email", "Enter a valid email address.", 400)

    if User.objects.filter(email=normalized_email).exists():
        return _error("email_unavailable", "This email address cannot be registered.", 400)

    user = User(email=normalized_email)
    try:
        validate_password(password, user=user)
    except ValidationError as exc:
        return _error("invalid_password", " ".join(exc.messages), 400)

    user.set_password(password)
    user.save()
    login(request, user)
    return JsonResponse({"user": _user_payload(user)}, status=201)
