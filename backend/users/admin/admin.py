from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.translation import gettext_lazy as _

from ..models import User
from ..rules import assignable_roles, is_superadmin, visible_users
from .superadmin import CustomUserSuperAdmin

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "role",
        "is_active",
        "date_joined"
    )
    list_filter = ("role","is_active")
    search_fields = ("username","email","first_name","last_name")
    ordering = ("username",)
    fieldsets = (
        (None,{"fields":("username","password")}),
        (_("Información personal"), {
            "fields":("first_name","last_name","email","phone","area")
        }),
        (_("Rol y permisos"), {
            "fields":(
                "role",
                "is_active",
                "is_staff",
                "groups",                
            ),
        }),
        (_("Fechas"),{"fields":("last_login","date_joined")}),
    )
    add_fieldsets = (
        (None,{
            "classes":("wide",),
            "fields":(
                "username",
                "email",
                "first_name",
                "last_name",
                "role",
                "password1",
                "password2",
            )
        }),
    )

    def get_fieldsets(self, request, obj=None):
        if obj is not None and is_superadmin(request.user):
            return CustomUserSuperAdmin.fieldsets
        return super().get_fieldsets(request, obj)

    def get_list_filter(self, request):
        if is_superadmin(request.user):
            return CustomUserSuperAdmin.list_filter
        return super().get_list_filter(request)

    def get_queryset(self, request):
        # Quien no es superadmin no ve a los superadmins: no puede editarlos,
        # borrarlos ni cambiarles la contraseña.
        return visible_users(request.user, super().get_queryset(request))

    def formfield_for_choice_field(self, db_field, request, **kwargs):
        # Solo se ofrecen (y se aceptan) los roles que el usuario puede asignar.
        if db_field.name == "role":
            allowed = assignable_roles(request.user)
            kwargs["choices"] = [c for c in db_field.choices if c[0] in allowed]
        return super().formfield_for_choice_field(db_field, request, **kwargs)
