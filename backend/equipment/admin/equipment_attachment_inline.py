from django.contrib import admin

from ..models import EquipmentAttachment


class EquipmentAttachmentInline(admin.TabularInline):

    model = EquipmentAttachment
    extra = 0
    fields = ("attachment_type","title","file","uploaded_by","uploaded_at",)
    readonly_fields = ("uploaded_at",)
    ordering = ("-uploaded_at",)
