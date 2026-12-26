from datetime import timedelta

from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_protect
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from apps.catalog.models import Business
from .models import BusinessEnquiry
from .serializers import EnquiryInboxSerializer, PublicEnquirySerializer


@method_decorator(csrf_protect, name="dispatch")
class PublicEnquiryCreateView(APIView):
    permission_classes = (AllowAny,)
    throttle_classes = (ScopedRateThrottle,)
    throttle_scope = "enquiry-create"

    def post(self, request):
        serializer = PublicEnquirySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        enquiry = serializer.save(
            submitted_by=request.user if request.user.is_authenticated else None,
            expires_at=timezone.now() + timedelta(days=90),
        )
        return Response(
            {"id": str(enquiry.pk), "status": enquiry.status},
            status=status.HTTP_201_CREATED,
        )


@method_decorator(csrf_protect, name="dispatch")
class OwnerEnquiryInboxView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request, business_id):
        business = get_object_or_404(
            Business,
            pk=business_id,
            owner=request.user,
        )
        enquiries = BusinessEnquiry.objects.filter(
            branch__business=business,
        ).select_related("branch").order_by("-created_at")
        return Response(EnquiryInboxSerializer(enquiries, many=True).data)

    def patch(self, request, business_id):
        enquiry_id = request.data.get("id")
        new_status = request.data.get("status")
        if new_status not in BusinessEnquiry.Status.values:
            return Response(
                {"status": "Choose a valid enquiry status."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        enquiry = get_object_or_404(
            BusinessEnquiry,
            pk=enquiry_id,
            branch__business__owner=request.user,
            branch__business_id=business_id,
        )
        enquiry.status = new_status
        enquiry.save(update_fields=["status", "updated_at"])
        return Response(EnquiryInboxSerializer(enquiry).data)
