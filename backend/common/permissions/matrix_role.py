 
from users.rules.roles import UserRole

from .actions import (
    CREATE,
    VIEW,
    EDIT,
    DELETE,
    _ALL,
)

# Matriz rol × recurso × acciones permitidas.
#
# ESPEJO EXACTO de frontend/src/lib/permissions.ts — si cambia
# uno, cambia el otro. El frontend solo esconde botones; la autorización real
# la impone `HasRolePermission` aquí. El recurso "users" tiene su propia lógica
# en api/v1/users/views.py (IsAdminRole + check_object_permissions) y NO pasa
# por esta matriz.

ROLE_MATRIX: dict[str,dict[str,frozenset[str]]] = {
    UserRole.SUPERADMIN: {
        "branches":_ALL,
        "equipment":_ALL,
        # Registrar / editar / borrar mantenimientos en el historial es
        # exclusivo del coordinador. El superadmin solo lo consulta.
        "maintenance":frozenset({VIEW}),
        "scheduling":_ALL,
        "failures":_ALL,
        "work_orders":_ALL,
    },
    UserRole.ADMIN: {
        "branches":_ALL,
        "equipment":_ALL,
        # Registrar / editar / borrar mantenimientos en el historial es
        # exclusivo del coordinador. El resto de la gestión solo lo consulta
        # (hoja de vida del equipo, KPIs).
        "maintenance":frozenset({VIEW}),
        "scheduling":_ALL,
        "failures":_ALL,
        "work_orders":_ALL,
    },
    UserRole.COORDINADOR: {
        "branches":frozenset({VIEW}),
        "equipment":frozenset({VIEW,CREATE,EDIT}),
        "maintenance":_ALL,
        "scheduling":_ALL,
        "failures":frozenset({VIEW,CREATE,EDIT}),
        "work_orders":_ALL,
    },
    UserRole.INGENIERO: {
        "branches":frozenset({VIEW}),
        "equipment":frozenset({VIEW,CREATE}),
        # Consulta solicitudes asignadas (área solicitante); no las gestiona.
        # El trabajo lo ejecuta desde órdenes de trabajo y reportes de falla.
        "scheduling":frozenset({VIEW}),
        "failures":frozenset({VIEW,CREATE,EDIT}),
        "work_orders":frozenset({VIEW,CREATE,EDIT}),
    },
    UserRole.TECNICO:{
        "equipment":frozenset({VIEW}),
        "failures":frozenset({VIEW,CREATE}),
        "scheduling":frozenset({VIEW,CREATE}),
    },
    UserRole.USUARIO:{
        "equipment":frozenset({VIEW}),
        "scheduling":frozenset({VIEW,CREATE}),
    },
}