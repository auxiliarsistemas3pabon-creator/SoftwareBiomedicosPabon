from django.contrib import admin

from ..models import EquipmentInstruction


@admin.register(EquipmentInstruction)
class EquipmentInstructionAdmin(admin.ModelAdmin):

    list_display = (
        "equipment",
        "instruction_type",
        "sequence",
        "activity",
    )

    list_filter = (
        "instruction_type",
    )

    search_fields = (
        "equipment__name",
        "equipment__asset_tag",
        "activity",
    )

    ordering = (
        "equipment",
        "instruction_type",
        "sequence",
    )

    autocomplete_fields = (
        "equipment",

    )
