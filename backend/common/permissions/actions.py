# Acciones abstractas

VIEW, CREATE,EDIT, DELETE = "view","create","edit","delete"
_ALL = frozenset({VIEW,CREATE,EDIT,DELETE})

# Acción de DRF → acción abstracta.
_STANDARD_ACTIONS = {
    "list":VIEW,
    "retrieve":VIEW,
    "create":CREATE,
    "update":EDIT,
    "partial_update":EDIT,
    "destroy":DELETE,
}
