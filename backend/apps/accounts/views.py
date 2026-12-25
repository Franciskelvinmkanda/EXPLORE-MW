from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.views.decorators.csrf import ensure_csrf_cookie
from django.utils.decorators import method_decorator
from django.middleware.csrf import get_token
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import ScopedRateThrottle
from django.contrib.auth import get_user_model
User=get_user_model()
def user_payload(user): return {'id':user.pk,'email':user.email,'first_name':user.first_name,'last_name':user.last_name}
@method_decorator(ensure_csrf_cookie,name='dispatch')
class CsrfView(APIView):
    permission_classes=[AllowAny]
    def get(self,request): return Response({'csrfToken':get_token(request)})
class RegisterView(APIView):
    permission_classes=[AllowAny]; throttle_classes=[ScopedRateThrottle]; throttle_scope='auth'
    def post(self,request):
        email=str(request.data.get('email','')).strip().lower(); password=request.data.get('password','')
        if not email or len(email)>254 or '@' not in email: return Response({'email':'Enter a valid email address.'},status=400)
        if not isinstance(password,str) or not password: return Response({'password':'A password is required.'},status=400)
        if User.objects.filter(username=email).exists(): return Response({'email':'An account with this email already exists.'},status=400)
        try: validate_password(password)
        except DjangoValidationError as exc: return Response({'password':list(exc.messages)},status=400)
        user=User.objects.create_user(username=email,email=email,password=password,first_name=str(request.data.get('first_name',''))[:150],last_name=str(request.data.get('last_name',''))[:150])
        login(request,user); return Response(user_payload(user),status=status.HTTP_201_CREATED)
class LoginView(APIView):
    permission_classes=[AllowAny]; throttle_classes=[ScopedRateThrottle]; throttle_scope='auth'
    def post(self,request):
        email=str(request.data.get('email','')).strip().lower(); password=request.data.get('password','')
        user=authenticate(request,username=email,password=password)
        if user is None: return Response({'detail':'Email or password is incorrect.'},status=status.HTTP_400_BAD_REQUEST)
        login(request,user); return Response(user_payload(user))
class LogoutView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request): logout(request); return Response(status=status.HTTP_204_NO_CONTENT)
class MeView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request): return Response(user_payload(request.user))
    def patch(self,request):
        request.user.first_name=str(request.data.get('first_name',request.user.first_name))[:150]
        request.user.last_name=str(request.data.get('last_name',request.user.last_name))[:150]
        request.user.save(update_fields=['first_name','last_name']); return Response(user_payload(request.user))
