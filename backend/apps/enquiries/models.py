import uuid

from django.conf import settings
from django.db import models


class BusinessEnquiry(models.Model):
    class Status(models.TextChoices):
        RECEIVED = "received", "Received"
        RESPONDED = "responded", "Responded"
        CLOSED = "closed", "Closed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    branch = models.ForeignKey(
        "catalog.BusinessLocation",
        on_delete=models.CASCADE,
        related_name="enquiries",
    )
    submitted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="business_enquiries",
    )
    sender_name = models.CharField(max_length=120)
    sender_email = models.EmailField()
    sender_phone = models.CharField(max_length=40, blank=True)
    message = models.TextField(max_length=3000)
    privacy_consent = models.BooleanField(default=False)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.RECEIVED,
    )
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Enquiry from {self.sender_name} to {self.branch.business.name}"
