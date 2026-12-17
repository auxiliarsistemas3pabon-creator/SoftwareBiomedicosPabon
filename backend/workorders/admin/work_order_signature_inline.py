from django.contrib import admin

from ..models import WorkOrderSignature


class WorkOrderSignatureInline(admin.TabularInline):

    model = WorkOrderSignature
    extra = 0
    fields = ("role""signed_by","signed_at",)
    read_only_fields = ("signed_at",)
