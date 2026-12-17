from django.contrib import admin

from ..models import EquipmentAttachment


@admin.register(EquipmentAttachment)
class EquipmentAttachmentAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "equipment",
        "attachment_type",
        "uploaded_by",
        "uploaded_at",
    )

    list_filter = (
        "attachment_type",
    )

    search_fields = (
        "title",
        "equipment__name",
        "equipment__asset_tag",
    )

    ordering = (
        "-uploaded_at",
    )

    autocomplete_fields = (
        "equipment",
        "uploaded_by",
    )

    readonly_fields = (
        "uploaded_at",
    )
