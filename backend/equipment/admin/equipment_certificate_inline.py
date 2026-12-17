from django.contrib import admin

from ..models import EquipmentCertificate


class EquipmentCertificateInline(admin.TabularInline):

    model = EquipmentCertificate
    extra = 0
    fields = ("certificate_number","certificate_date","responsible","observations","file",)
    ordering = ("-certificate_date",)
