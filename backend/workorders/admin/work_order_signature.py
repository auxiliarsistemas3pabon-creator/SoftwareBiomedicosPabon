from django.contrib import admin

from ..models import WorkOrderSignature


@admin.register(WorkOrderSignature)
class WorkOrderSignatureAdmin(admin.ModelAdmin):

    list_display = (
        "work_order",
        "role",
        "signed_by",
        "signed_at",
    )

    list_filter = (
        "role",
    )

    search_filters = (
        "signed_by",
        "role",
        "work_order__number",
    )

    ordering = (
        "signed_at",
    )

    autocomplete_fields = (
        "work_order",
    )

    readonly_fields = (
        "signed_at",
    )
