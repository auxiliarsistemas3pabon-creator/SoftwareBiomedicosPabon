from django.contrib import admin

from ..models import EquipmentInstruction


class EquipmentInstructionInline(admin.TabularInline):

    model = EquipmentInstruction
    extra = 0
    fields = ("instruction_type","sequence","activity",)

    ordering = ("instruction_type","sequence",)
