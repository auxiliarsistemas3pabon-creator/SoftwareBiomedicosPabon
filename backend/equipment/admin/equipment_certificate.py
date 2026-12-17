from django.contrib import admin

from ..models import EquipmentCertificate


@admin.register(EquipmentCertificate)
class EquipmentCertificateAdmin(admin.ModelAdmin):

    list_display = (
        "certificate_number",
        "equipment",
        "certificate_date",
        "responsible",
    )

    list_filter = (
        "certificate_date",
    )

    search_fields = (
        "certificate_number",
        "responsible",
        "equipment__name",
        "equipment__asset_tag",
    )

    ordering = (
        "-certificate_date",
    )

    autocomplete_fields = (
        "equipment",
    )

    readonly_fields = (
        "created_at",
    )
