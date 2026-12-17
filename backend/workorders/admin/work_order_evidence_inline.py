from django.contrib import admin

from ..models import WorkOrderEvidence


class WorkOrderEvidenceInline(admin.TabularInline):

    model = WorkOrderEvidence
    extra = 0
    fields = ("evidence_type","description","file")
