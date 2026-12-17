# PBioSoft

Sistema de Gestión de Equipos Biomédicos: inventario de equipos, mantenimiento
preventivo/correctivo, fallas, agendamiento y usuarios por sede, para una
clínica. El repo tiene tres proyectos independientes que comparten una misma
API:

| Carpeta | Qué es | Stack |
|---|---|---|
| [`backend/`](backend) | Backend / API REST | Django + DRF + Postgres + Redis/Celery |
| [`frontend/`](frontend) | Frontend web (panel admin) | React + Vite + TypeScript |
| [`EbMobile/`](EbMobile) | App móvil (réplica funcional del web) | React Native + Expo |

Cada carpeta tiene su propio README/documentación con el detalle de
instalación, variables de entorno y scripts — este archivo es solo el mapa de
cómo encajan las tres piezas y cómo levantarlas juntas en local.

## Arquitectura

```
                      ┌─────────────────────┐
                      │   backend      │
                      │   Django + DRF        │
                      │   :8000               │
                      └─────┬──────────┬─────┘
                            │          │
                 cookies httpOnly   Bearer token
                    (mismo origen)   (header Authorization)
                            │          │
              ┌─────────────┘          └─────────────┐
              ▼                                       ▼
  ┌───────────────────────┐              ┌───────────────────────┐
  │ frontend│              │       EbMobile         │
  │  React + Vite (web)    │              │  React Native + Expo   │
  │  :5173 (proxy /api)    │              │                        │
  └───────────────────────┘              └───────────────────────┘
```

El backend expone una única API en `/api/v1/`, pero autentica a cada cliente
de forma distinta (ver [`backend/api/v1/common/authentication.py`](backend/api/v1/common/authentication.py)):

- **Web**: login devuelve el JWT como cookies `httpOnly` (no accesibles desde
  JS, protección contra robo por XSS). En dev, el proxy de Vite hace que
  frontend y backend compartan origen; en prod, nginx cumple ese mismo rol.
- **Móvil**: login clásico, el JWT viaja en el header `Authorization: Bearer`
  y se guarda en `expo-secure-store` (Keychain/EncryptedSharedPreferences).

`frontend` y `EbMobile` son intencionalmente una "réplica
funcional" el uno del otro (mismas reglas de negocio, permisos por rol y
normalización de errores) — ver el porqué en
[`EbMobile/DOCUMENTACION.md`](EbMobile/DOCUMENTACION.md#13-reuso-de-conocimiento-del-web).
Como consecuencia, `src/types/` y `src/services/` están duplicados a mano
entre ambos proyectos. Para que esa duplicación no se desincronice con el
contrato real de la API, el backend expone su schema OpenAPI y ambos
frontends pueden regenerar sus tipos desde ahí — ver
["Tipos generados desde el schema OpenAPI"](#tipos-generados-desde-el-schema-openapi).

## Levantar todo en local

```bash
# 1. Backend (Postgres + Redis + Django)
cd backend
# Configure backend/.env locally before first startup; never commit this file.
docker compose up -d
# -> API en http://localhost:8010, docs en http://localhost:8010/api/docs/

# 2. Frontend web
cd ../frontend
# Configure frontend/.env locally: VITE_API_BASE_URL=/api/v1
pnpm install && pnpm dev
# -> http://127.0.0.1:5173 (el proxy de Vite habla con :8000)

# 3. App móvil (en otra terminal, opcional)
cd ../EbMobile
# Configure EbMobile/.env locally for your emulator or device
npm install && npm start
```

El backend carga su archivo local `backend/.env`; Vite y Expo leen `frontend/.env`
y `EbMobile/.env`, respectivamente. Los archivos `.env` están excluidos de Git.
Configura los valores requeridos a partir de las variables leídas por
`backend/config/settings/` y la configuración Compose. En web usa
`VITE_API_BASE_URL=/api/v1`; en móvil usa `EXPO_PUBLIC_API_BASE_URL` con la URL
accesible desde tu simulador, emulador o dispositivo. No guardes secretos en
variables `VITE_*` o `EXPO_PUBLIC_*`: los valores públicos se incluyen en el cliente.
En CI las variables de prueba se declaran en GitHub Actions; en producción, los
secretos deben inyectarse desde la plataforma de despliegue, nunca desde este repositorio.

## Documentación por proyecto

- **Backend**: [`backend/docs/postman/`](backend/docs/postman) (colección Postman) y Swagger/Redoc en
  `/api/docs/` y `/api/redoc/` con el servidor corriendo.
- **Web**: [`frontend/README.md`](frontend/README.md)
- **Móvil**: [`EbMobile/DOCUMENTACION.md`](EbMobile/DOCUMENTACION.md) (documento técnico extendido, incluye el porqué de cada decisión de stack)

## Tipos generados desde el schema OpenAPI

`backend` expone su schema OpenAPI (drf-spectacular). En vez de que
cada frontend le pegue a un backend corriendo para generar tipos, el schema
queda **versionado como archivo** en
[`backend/docs/openapi-schema.yaml`](backend/docs/openapi-schema.yaml)
— así regenerar tipos en el frontend no depende de tener Docker levantado, y
el propio `openapi-schema.yaml` sirve como diff legible del contrato de la
API en cada PR que toque el backend.

Cuando cambias algo en `backend` (un modelo, un serializer, una vista),
regeneras ese archivo:

```bash
cd backend
docker compose up -d          # o cualquier entorno con el venv activo
docker compose exec web python manage.py spectacular \
  --file docs/openapi-schema.yaml --settings=config.settings.dev
```

Y luego, en cada frontend, regeneras sus tipos a partir de ese archivo (no
necesita el backend corriendo, solo el `.yaml` actualizado):

```bash
cd frontend && npm run generate:api-types
cd EbMobile && npm run generate:api-types
```

Esto produce `src/types/api-schema.d.ts` en cada proyecto (versionado en git,
igual que el schema). Los tipos escritos a mano en `src/types/*.ts` **no se
reemplazaron** por esto — es una herramienta para ir migrando gradualmente y,
mientras tanto, para detectar en revisión de código cuándo un cambio del
backend afecta a los frontends, sin depender de acordarse de actualizar los
dos a mano.

> Nota: 3 endpoints basados en `APIView` sin `serializer_class`
> (`CookieTokenLogoutView`, `CookieTokenRefreshView`, `DashboardSummaryView`)
> no tienen tipado fino en el schema todavía — drf-spectacular hace fallback
> genérico para esos. Se puede refinar con `@extend_schema` si en algún
> momento hace falta el tipo exacto ahí.

## Copias de seguridad de la base de datos (`.dump`)

Mi base de datos es PostgreSQL 16 y corre en el contenedor `db` del
`docker-compose` del backend (volumen `backend_postgres_data`). Las copias las
hago con `pg_dump` en formato custom (`-Fc`), que genera un `.dump` comprimido y
restaurable con `pg_restore`. Los valores por defecto son base `biometric_db` y
usuario `biometric_user`; si cambié `POSTGRES_DB` o `POSTGRES_USER` en
`backend/.env`, uso esos valores en los comandos.

> Los `.dump` contienen datos reales (usuarios, hashes, equipos). Los guardo
> fuera del repositorio o en una carpeta ignorada por Git, y nunca los subo.

### 1. Hacer una copia

Con el contenedor `db` levantado (`cd backend && docker compose up -d db`):

```bash
cd backend
mkdir -p backups

docker compose exec -T db pg_dump -U biometric_user -d biometric_db -Fc \
  > backups/biometric_db_$(date +%Y%m%d_%H%M%S).dump
```

En PowerShell:

```powershell
cd backend
New-Item -ItemType Directory -Force backups | Out-Null
$f = "backups\biometric_db_$(Get-Date -Format yyyyMMdd_HHmmss).dump"
cmd /c "docker compose exec -T db pg_dump -U biometric_user -d biometric_db -Fc > $f"
```

(En PowerShell uso `cmd /c` porque el operador `>` de PowerShell 5.1 re-codifica
la salida y corrompe el binario.)

### 2. Verificar que la copia sirve

```bash
docker compose exec -T db pg_restore --list < backups/<archivo>.dump | head
```

En PowerShell (no admite `<`, así que también uso `cmd /c`):

```powershell
cmd /c "docker compose exec -T db pg_restore --list < backups\<archivo>.dump" | Select-Object -First 20
```

Si lista tablas y secuencias, el archivo está bien. Un `.dump` de 0 bytes o con
error significa que la copia falló: la repito.

### 3. Restaurar

Esto **sobrescribe** los datos actuales, así que antes hago una copia nueva del
estado actual.

```bash
# detener lo que usa la BD
docker compose stop web celery_worker celery_beat

# recrear la base vacía
docker compose exec -T db psql -U biometric_user -d postgres \
  -c "DROP DATABASE IF EXISTS biometric_db;" \
  -c "CREATE DATABASE biometric_db OWNER biometric_user;"

# restaurar
docker compose exec -T db pg_restore -U biometric_user -d biometric_db \
  --no-owner --no-privileges < backups/<archivo>.dump

# volver a levantar
docker compose start web celery_worker celery_beat
```

Para restaurar sin borrar la base (solo reemplazar objetos existentes) uso
`pg_restore --clean --if-exists` en lugar del `DROP/CREATE`.

### 4. Qué más respaldo

El `.dump` solo cubre la base de datos. Los archivos subidos por los usuarios
(documentos adjuntos de equipos, órdenes, etc.) viven en `backend/media/` y los
copio aparte (por ejemplo, comprimiendo esa carpeta con la misma fecha del dump).
También conservo `backend/.env` en un lugar seguro, porque sin las claves no
puedo reconstruir el entorno.

### 5. Rutina

- Copia antes de cada migración grande, de cada refactor o de cada despliegue.
- Copia periódica (mínimo semanal) y conservo las últimas N, borrando las viejas.
- De vez en cuando pruebo una restauración en una base temporal: una copia que
  nunca restauré no es una copia confiable.

## Migraciones de Django con Docker

Todo lo hago desde el contenedor `web` del backend, para no depender del Python
de mi máquina. El `entrypoint.sh` ya ejecuta `python manage.py migrate --noinput`
al arrancar, pero **no** genera migraciones: `makemigrations` lo corro yo a mano.

Las apps con migraciones son: `audit`, `branches`, `catalog`, `equipment`,
`failures`, `maintenance`, `scheduling`, `users` y `workorders`.

### Flujo normal (después de cambiar un modelo)

```bash
cd backend
docker compose up -d                                   # db, redis, web...

# 1. generar la migración (nombre descriptivo con -n)
docker compose exec web python manage.py makemigrations -n descripcion_del_cambio

# 2. revisar el archivo generado en <app>/migrations/ antes de aplicarlo
# 3. aplicarla
docker compose exec web python manage.py migrate

# 4. comprobar que no queda nada pendiente (debe decir "No changes detected")
docker compose exec web python manage.py makemigrations --check --dry-run
```

Para una sola app: `makemigrations equipment` / `migrate equipment`.

Comandos útiles:

```bash
docker compose exec web python manage.py showmigrations          # estado de todas
docker compose exec web python manage.py sqlmigrate equipment 0001   # ver el SQL
docker compose exec web python manage.py migrate equipment 0003  # volver a una migración
```

Como el código se monta en el contenedor, los archivos de migración generados
aparecen directamente en `backend/<app>/migrations/`.

### Estado actual

Las migraciones están generadas y aplicadas en Docker (16 de diciembre de 2026).
Para cambios nuevos en los modelos sigo el flujo normal de arriba.

### Reinicio limpio de migraciones (solo si hay que rehacerlas desde cero)

Este procedimiento **borra la base de datos**. Antes hay que borrar las
migraciones de cada app (dejando solo el `__init__.py`) y **hacer un `.dump`**
(ver la sección de copias de seguridad). La copia de las migraciones anteriores
a la reconstrucción está en `migrations_backup_20261214/`, fuera de
`softwarebiomedicos`.

```bash
cd backend

# 1. detener servicios y borrar la base y su volumen (la BD vieja trae
#    la tabla django_migrations con el historial anterior)
docker compose down -v

# 2. levantar solo la base de datos
docker compose up -d db

# 3. generar las migraciones iniciales de todas las apps a la vez
#    (Django resuelve el orden de dependencias; users es el modelo de usuario
#    personalizado y debe quedar primero)
docker compose run --rm web python manage.py makemigrations \
  users branches catalog audit equipment maintenance scheduling failures workorders

# 4. si pide crear dependencias o muestra conflictos, repetir sin argumentos:
#    docker compose run --rm web python manage.py makemigrations

# 5. levantar todo (el entrypoint aplica migrate) y comprobar
docker compose up -d
docker compose exec web python manage.py showmigrations
docker compose exec web python manage.py makemigrations --check --dry-run
```

Si necesito **conservar los datos** de una base ya existente en lugar de
borrarla, no uso `down -v`. En su lugar, con las migraciones nuevas ya
generadas, las marco como aplicadas sin ejecutarlas:

```bash
docker compose exec db psql -U biometric_user -d biometric_db \
  -c "DELETE FROM django_migrations;"
docker compose exec web python manage.py migrate --fake-initial
```

Compruebo después que el esquema coincide con los modelos (`makemigrations --check`)
y que la app responde. Solo aplica si los modelos no cambiaron respecto a la BD.

### Reglas

- Nunca edito una migración que ya se aplicó en otro entorno: creo una nueva.
- Subo las migraciones al repositorio junto con el cambio de modelo que las generó.
- Si dos ramas generan la misma numeración (pasó en `scheduling` con dos `0003`),
  resuelvo con `python manage.py makemigrations --merge`.
- Después de tocar modelos regenero el schema OpenAPI (sección anterior).
