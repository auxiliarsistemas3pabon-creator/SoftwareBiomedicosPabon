from django.contrib import admin

from ..models import WorkOrderEvidence


@admin.register(WorkOrderEvidence)
class WorkOrderEvidenceAdmin(admin.ModelAdmin):
    list_display = (
        "work_order",
        "evidence_type",
        "description",
    )

    list_filter = (
        "evidence_type",
    )

    search_fields = (
        "description",
        "work_order__number",
    )

    autocomplete_fields = (
        "work_order",
    )
