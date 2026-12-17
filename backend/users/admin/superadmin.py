from django.contrib.auth.admin import UserAdmin
from django.utils.translation import gettext_lazy as _


class CustomUserSuperAdmin(UserAdmin):
    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "role",
        "is_active",
        "date_joined",
    )
    list_filter = ("role","is_active","is_staff")
    search_fields = ("username","email","first_name","last_name")
    ordering = ("username",)
    fieldsets = (
        (None,{"fields":("username","password")}),
        (_("Información personal"), {
            "fields":("first_name","last_name","email","phone","area")
        }),
        (_("Rol y permisos"),{
            "fields":(
                "role",
                "is_active",
                "groups",
                "user_permissions",
            )
        }),
        (_("Fechas"),{"fields":("last_login","date_joined")})
    )
    add_fieldsets = (
        (None,{
            "classes":("wide",),
            "fields":(
                "username",
                "email",
                "first_name",
                "last_name",
                "password1",
                "password2",
            )
        }),
    )
