import uuid

from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q


class TimestampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Region(TimestampedModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True)
    description = models.TextField(blank=True)
    is_published = models.BooleanField(default=False)

    class Meta:
        ordering = ["name"]  # noqa: RUF012

    def __str__(self):
        return self.name


class District(TimestampedModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    region = models.ForeignKey(
        Region,
        on_delete=models.PROTECT,
        related_name="districts",
    )
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140)
    description = models.TextField(blank=True)
    is_published = models.BooleanField(default=False)

    class Meta:
        ordering = ["name"]  # noqa: RUF012
        constraints = (
            models.UniqueConstraint(
                fields=["region", "slug"],
                name="catalog_unique_district_slug_per_region",
            ),
            models.UniqueConstraint(
                fields=["region", "name"],
                name="catalog_unique_district_name_per_region",
            ),
        )

    def __str__(self):
        return f"{self.name}, {self.region.name}"


class Destination(TimestampedModel):
    class DestinationType(models.TextChoices):
        NATURE = "nature", "Nature"
        WILDLIFE = "wildlife", "Wildlife"
        LAKESHORE = "lakeshore", "Lakeshore"
        MOUNTAIN = "mountain", "Mountain"
        ISLAND = "island", "Island"
        TOWN = "town", "Town"
        HISTORICAL_SITE = "historical_site", "Historical site"
        MUSEUM = "museum", "Museum"
        CULTURAL_HERITAGE = "cultural_heritage", "Cultural heritage"
        RELIGIOUS_HERITAGE = "religious_heritage", "Religious heritage"
        OTHER = "other", "Other"

    class PublicationStatus(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    district = models.ForeignKey(
        District,
        on_delete=models.PROTECT,
        related_name="destinations",
    )
    name = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200)
    destination_type = models.CharField(
        max_length=24,
        choices=DestinationType.choices,
        default=DestinationType.OTHER,
    )
    summary = models.CharField(max_length=280, blank=True)
    description = models.TextField(blank=True)
    visitor_information = models.TextField(blank=True)
    access_notes = models.TextField(blank=True)
    opening_hours = models.CharField(max_length=500, blank=True)
    best_visit_period = models.CharField(max_length=240, blank=True)
    suggested_duration_minutes = models.PositiveSmallIntegerField(null=True, blank=True)
    access_status = models.CharField(max_length=24, choices=(("confirm_before_visit", "Confirm before visit"), ("scheduled_visit", "Scheduled visit required"), ("restricted", "Restricted access"), ("seasonal", "Seasonal access"), ("closed", "Closed")), default="confirm_before_visit")
    coordinate_source_url = models.URLField(max_length=500, blank=True)
    coordinate_note = models.CharField(max_length=300, blank=True)
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    status = models.CharField(
        max_length=12,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    is_featured = models.BooleanField(default=False)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["name"]  # noqa: RUF012
        constraints = [  # noqa: RUF012
            models.UniqueConstraint(
                fields=["district", "slug"],
                name="catalog_unique_destination_slug_per_district",
            ),
            models.CheckConstraint(
                condition=(
                    Q(latitude__isnull=True, longitude__isnull=True)
                    | Q(latitude__isnull=False, longitude__isnull=False)
                ),
                name="catalog_destination_coordinates_pair",
            ),
            models.CheckConstraint(
                condition=(Q(latitude__isnull=True, coordinate_source_url="") | (Q(latitude__isnull=False) & ~Q(coordinate_source_url=""))),
                name="catalog_destination_coordinate_source",
            ),
            models.CheckConstraint(
                condition=(
                    Q(latitude__isnull=True)
                    | Q(latitude__gte=-90, latitude__lte=90)
                ),
                name="catalog_destination_latitude_range",
            ),
            models.CheckConstraint(
                condition=(
                    Q(longitude__isnull=True)
                    | Q(longitude__gte=-180, longitude__lte=180)
                ),
                name="catalog_destination_longitude_range",
            ),
        ]

    def clean(self):
        super().clean()
        errors = {}
        if (self.latitude is None) != (self.longitude is None):
            errors["latitude"] = (
                "Latitude and longitude must either both be provided or both be empty."
            )
            errors["longitude"] = (
                "Latitude and longitude must either both be provided or both be empty."
            )
        if self.latitude is not None and not -90 <= self.latitude <= 90:
            errors["latitude"] = "Latitude must be between -90 and 90."
        if self.latitude is not None and not self.coordinate_source_url.startswith("https://"):
            errors["coordinate_source_url"] = "Coordinates require an HTTPS source URL."
        if self.coordinate_source_url and not self.coordinate_source_url.startswith("https://"):
            errors["coordinate_source_url"] = "Coordinate source URLs must use HTTPS."
        if self.longitude is not None and not -180 <= self.longitude <= 180:
            errors["longitude"] = "Longitude must be between -180 and 180."
        if errors:
            raise ValidationError(errors)

    def __str__(self):
        return self.name


class Business(TimestampedModel):
    class Category(models.TextChoices):
        ACCOMMODATION = "accommodation", "Accommodation"
        EXPERIENCE = "experience", "Experience"
        TOUR_OPERATOR = "tour_operator", "Tour operator"
        TRANSPORT = "transport", "Transport"
        RESTAURANT = "restaurant", "Restaurant"
        OTHER = "other", "Other"

    class ReviewStatus(models.TextChoices):
        DRAFT = "draft", "Draft"
        PENDING = "pending", "Pending review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="businesses",
    )
    name = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True)
    category = models.CharField(max_length=24, choices=Category.choices)
    description = models.TextField(blank=True)
    public_email = models.EmailField(blank=True)
    public_phone = models.CharField(max_length=40, blank=True)
    website_url = models.URLField(blank=True)
    booking_url = models.URLField(blank=True)
    status = models.CharField(
        max_length=12,
        choices=ReviewStatus.choices,
        default=ReviewStatus.DRAFT,
    )

    class Meta:
        ordering = ["name"]  # noqa: RUF012

    def __str__(self):
        return self.name


class BusinessImage(TimestampedModel):
    class RightsBasis(models.TextChoices):
        CREATIVE_COMMONS = "creative_commons", "Creative Commons"
        PUBLIC_DOMAIN = "public_domain", "Public domain"
        WRITTEN_PERMISSION = "written_permission", "Written permission"
        OWNER_SUBMITTED = "owner_submitted", "Submitted by business owner"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business = models.ForeignKey(
        Business, on_delete=models.CASCADE, related_name="images"
    )
    image_url = models.URLField(max_length=1000)
    source_url = models.URLField(max_length=500, blank=True)
    creator = models.CharField(max_length=180, blank=True)
    rights_holder = models.CharField(max_length=180, blank=True)
    rights_basis = models.CharField(max_length=24, choices=RightsBasis.choices)
    license_name = models.CharField(max_length=120, blank=True)
    license_url = models.URLField(max_length=500, blank=True)
    rights_evidence = models.TextField(blank=True)
    attribution_text = models.CharField(max_length=500, blank=True)
    alt_text = models.CharField(max_length=240)
    is_cover = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=False)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "created_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["business", "image_url"],
                name="catalog_unique_business_image_url",
            ),
            models.UniqueConstraint(
                fields=["business"],
                condition=Q(is_cover=True),
                name="catalog_one_business_cover_image",
            ),
        ]

    def clean(self):
        super().clean()
        errors = {}
        for field in ("image_url", "source_url", "license_url"):
            value = getattr(self, field)
            if value and not value.startswith("https://"):
                errors[field] = "Image and evidence URLs must use HTTPS."
        if not self.alt_text.strip():
            errors["alt_text"] = "Alternative text is required."
        if self.is_approved:
            if not self.source_url.startswith("https://"):
                errors["source_url"] = "An HTTPS source page is required before approval."
            if not self.attribution_text.strip():
                errors["attribution_text"] = "Attribution text is required before approval."
        if self.rights_basis == self.RightsBasis.CREATIVE_COMMONS:
            if not self.creator.strip():
                errors["creator"] = "Creator attribution is required."
            if not self.license_name.strip() or not self.license_url.startswith("https://"):
                errors["license_url"] = "A named licence and HTTPS licence URL are required."
        elif self.rights_basis == self.RightsBasis.PUBLIC_DOMAIN:
            if not self.rights_evidence.strip():
                errors["rights_evidence"] = "Evidence for public-domain status is required."
        elif self.rights_basis == self.RightsBasis.WRITTEN_PERMISSION:
            if not self.rights_holder.strip() or not self.rights_evidence.strip():
                errors["rights_evidence"] = "Rights holder and written-permission evidence are required."
        elif self.rights_basis == self.RightsBasis.OWNER_SUBMITTED:
            if not self.rights_holder.strip() or not self.rights_evidence.strip():
                errors["rights_evidence"] = "Owner confirmation and rights-holder details are required."
        if self.is_approved and errors:
            raise ValidationError(errors)
        if errors:
            raise ValidationError(errors)

    def __str__(self):
        return f"{self.business.name} image"


class BusinessLocation(TimestampedModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business = models.ForeignKey(
        Business,
        on_delete=models.CASCADE,
        related_name="locations",
    )
    district = models.ForeignKey(
        District,
        on_delete=models.PROTECT,
        related_name="business_locations",
        null=True,
        blank=True,
    )
    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180)
    locality = models.CharField(max_length=160, blank=True)
    address = models.TextField()
    latitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    longitude = models.DecimalField(
        max_digits=9, decimal_places=6, null=True, blank=True
    )
    public_email = models.EmailField(blank=True)
    public_phone = models.CharField(max_length=40, blank=True)
    booking_url = models.URLField(blank=True)
    is_primary = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)

    class Meta:
        ordering = ["business__name", "name"]  # noqa: RUF012
        constraints = [  # noqa: RUF012
            models.UniqueConstraint(
                fields=["business", "slug"],
                name="catalog_unique_location_slug_per_business",
            ),
            models.UniqueConstraint(
                fields=["business"],
                condition=Q(is_primary=True),
                name="catalog_one_primary_location_per_business",
            ),
        ]

    def __str__(self):
        return f"{self.name} ({self.business.name})"


class AccommodationProfile(TimestampedModel):
    class AccommodationType(models.TextChoices):
        HOTEL = "hotel", "Hotel"
        LODGE = "lodge", "Lodge"
        GUESTHOUSE = "guesthouse", "Guesthouse"
        RESORT = "resort", "Resort"
        CAMPSITE = "campsite", "Campsite"
        HOSTEL = "hostel", "Hostel"
        SELF_CATERING = "self_catering", "Self-catering"
        OTHER = "other", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    location = models.OneToOneField(
        BusinessLocation,
        on_delete=models.CASCADE,
        related_name="accommodation_profile",
    )
    accommodation_type = models.CharField(
        max_length=24,
        choices=AccommodationType.choices,
    )
    check_in_time = models.TimeField(null=True, blank=True)
    check_out_time = models.TimeField(null=True, blank=True)
    room_count = models.PositiveSmallIntegerField(null=True, blank=True)
    amenities = models.JSONField(default=list, blank=True)
    accessibility_info = models.TextField(blank=True)

    class Meta:
        ordering = ["location__business__name", "location__name"]  # noqa: RUF012

    def __str__(self):
        return f"{self.location.name} accommodation"


class ExperienceProfile(TimestampedModel):
    class ExperienceType(models.TextChoices):
        ADVENTURE = "adventure", "Adventure"
        CULTURAL = "cultural", "Cultural"
        WILDLIFE = "wildlife", "Wildlife"
        WATER = "water", "Water"
        HIKING = "hiking", "Hiking"
        FOOD = "food", "Food and drink"
        SIGHTSEEING = "sightseeing", "Sightseeing"
        OTHER = "other", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    location = models.OneToOneField(
        BusinessLocation,
        on_delete=models.CASCADE,
        related_name="experience_profile",
    )
    experience_type = models.CharField(
        max_length=24,
        choices=ExperienceType.choices,
    )
    duration_minutes = models.PositiveIntegerField(null=True, blank=True)
    minimum_participants = models.PositiveSmallIntegerField(null=True, blank=True)
    maximum_participants = models.PositiveSmallIntegerField(null=True, blank=True)
    minimum_age = models.PositiveSmallIntegerField(null=True, blank=True)
    starting_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True,
    )
    price_currency = models.CharField(
        max_length=3,
        choices=(("MWK", "Malawian Kwacha"), ("USD", "US Dollar")),
        blank=True,
    )
    what_to_bring = models.TextField(blank=True)
    included = models.TextField(blank=True)
    accessibility_info = models.TextField(blank=True)

    class Meta:
        ordering = ["location__business__name", "location__name"]  # noqa: RUF012

    def __str__(self):
        return f"{self.location.name} experience"



class DestinationSource(TimestampedModel):
    class SourceType(models.TextChoices):
        OFFICIAL_TOURISM = "official_tourism", "Official tourism source"
        TOURISM_COUNCIL = "tourism_council", "Tourism council or industry source"
        CONSERVATION = "conservation", "Conservation organisation"
        HERITAGE = "heritage", "Heritage organisation"
        OTHER = "other", "Other"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    destination = models.ForeignKey(
        Destination, on_delete=models.CASCADE, related_name="sources"
    )
    source_type = models.CharField(max_length=24, choices=SourceType.choices)
    title = models.CharField(max_length=240)
    publisher = models.CharField(max_length=180)
    url = models.URLField(max_length=500)
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ["publisher", "title"]  # noqa: RUF012
        constraints = [  # noqa: RUF012
            models.UniqueConstraint(
                fields=["destination", "url"],
                name="catalog_unique_destination_source_url",
            ),
        ]

    def clean(self):
        super().clean()
        if self.url and not self.url.startswith("https://"):
            raise ValidationError({"url": "Source URLs must use HTTPS."})

    def __str__(self):
        return f"{self.publisher}: {self.title}"


class DestinationImage(TimestampedModel):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    destination = models.ForeignKey(
        Destination, on_delete=models.CASCADE, related_name="images"
    )
    image_url = models.URLField(max_length=1000)
    source_url = models.URLField(max_length=500)
    creator = models.CharField(max_length=180)
    license_name = models.CharField(max_length=120)
    license_url = models.URLField(max_length=500)
    attribution_text = models.CharField(max_length=500)
    alt_text = models.CharField(max_length=240)
    is_cover = models.BooleanField(default=False)
    is_approved = models.BooleanField(default=False)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "created_at"]  # noqa: RUF012
        constraints = [  # noqa: RUF012
            models.UniqueConstraint(
                fields=["destination", "image_url"],
                name="catalog_unique_destination_image_url",
            ),
            models.UniqueConstraint(
                fields=["destination"],
                condition=Q(is_cover=True),
                name="catalog_one_cover_image_per_destination",
            ),
        ]

    def clean(self):
        super().clean()
        errors = {}
        for field in ("image_url", "source_url", "license_url"):
            value = getattr(self, field)
            if value and not value.startswith("https://"):
                errors[field] = "Image and license URLs must use HTTPS."
        for field in ("creator", "license_name", "attribution_text", "alt_text"):
            if not getattr(self, field).strip():
                errors[field] = "This field is required for image reuse and accessibility."
        if errors:
            raise ValidationError(errors)

    def __str__(self):
        return f"{self.destination.name} image by {self.creator}"


class TravelGuide(TimestampedModel):
    class PublicationStatus(models.TextChoices):
        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"
        ARCHIVED = "archived", "Archived"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True)
    summary = models.CharField(max_length=300, blank=True)
    body = models.TextField()
    category = models.CharField(max_length=60, blank=True)
    cover_image_url = models.URLField(max_length=1000, blank=True)
    cover_image_alt = models.CharField(max_length=240, blank=True)
    source_references = models.JSONField(default=list, blank=True)
    status = models.CharField(
        max_length=12,
        choices=PublicationStatus.choices,
        default=PublicationStatus.DRAFT,
    )
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-published_at", "title"]

    def __str__(self):
        return self.title
