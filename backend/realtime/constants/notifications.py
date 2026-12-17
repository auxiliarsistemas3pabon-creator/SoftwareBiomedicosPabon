"""Grupo y códigos de cierre del canal `/ws/notifications/`."""

# Grupo único al que se unen todos los clientes autenticados. Cuando haga
# falta segmentar (por sede, por rol, por usuario) se agregan más grupos en
# `connect()`.
NOTIFICATIONS_GROUP = "notifications"

# Código de cierre que el frontend (lib/websocket.ts) interpreta como
# "sesión inválida/expirada": deja de reintentar.
AUTH_CLOSE_CODE = 4401
# Redis/channel layer caído: el cliente sí debe reintentar (no es 4401).
CHANNEL_LAYER_CLOSE_CODE = 1013
