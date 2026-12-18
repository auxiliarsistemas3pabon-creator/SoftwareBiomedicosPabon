"""Limpia un CSV o XLSX de usuarios y deja un CSV listo para `import_users`.

Uso:
    python manage.py clean_users origen.xlsx -o limpio.csv
    python manage.py clean_users origen.csv --dry-run
    python manage.py import_users limpio.csv

- Obligatorias las cabeceras username, email y password.
- Sin username se toma el del correo; un username repetido con otro correo
  recibe sufijo (_2, _3...).
- Se omiten las filas sin correo válido, sin password, con correo repetido
  o con un rol desconocido.
- --role: rol para las filas que no traen uno (por defecto tecnico).
- El reporte nunca muestra el contenido de las celdas (hay contraseñas y
  datos personales).
"""

from __future__ import annotations

import csv
import re
from pathlib import Path

from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.core.validators import validate_email

from ...models import UserRole
from ...normalizers import normalize_email, normalize_text, normalize_username
from ...validators import phone_validator
from .import_users import _col, _is_active, _role

_COLUMNS = (
    "username",
    "email",
    "password",
    "role",
    "first_name",
    "last_name",
    "phone",
    "area",
    "estado",
)
_REQUIRED = ("username", "email", "password")
_EMPTY_TOKENS = {"NO REGISTRA", "N/A"}
_EMAIL_IN_TEXT = re.compile(r"[^\s<>;,:]+@[^\s<>;,:]+")


def _cell(value: object) -> str:
    """Texto de una celda; los números enteros de Excel van sin '.0'."""
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    text = str(value).strip()
    return "" if text.upper() in _EMPTY_TOKENS else text


def _read_csv(path: Path) -> list[list[str]]:
    with path.open(encoding="utf-8-sig", newline="") as fh:
        header = fh.readline()
        delimiter = ";" if header.count(";") > header.count(",") else ","
        fh.seek(0)
        return [[_cell(v) for v in row] for row in csv.reader(fh, delimiter=delimiter)]


def _read_xlsx(path: Path) -> list[list[str]]:
    from openpyxl import load_workbook

    book = load_workbook(path, data_only=True)
    rows = []
    for row in book.active.iter_rows():
        values = []
        for cell in row:
            link = cell.hyperlink.target if cell.hyperlink else None
            if link and link.lower().startswith("mailto:"):
                values.append(link[len("mailto:"):].split("?")[0])
            else:
                values.append(_cell(cell.value))
        rows.append(values)
    book.close()
    return rows


def _email(value: str) -> str:
    """Correo normalizado ('Nombre <a@b.com>' incluido), o "" si no es válido."""
    match = _EMAIL_IN_TEXT.search(value)
    if not match:
        return ""
    email = normalize_email(match[0])
    try:
        validate_email(email)
    except ValidationError:
        return ""
    return email


def _phone(value: str) -> str:
    phone = normalize_text(re.sub(r"[^0-9+\-() ]", "", value))
    if sum(c.isdigit() for c in phone) < 7:
        return ""
    try:
        phone_validator(phone)
    except ValidationError:
        return ""
    return phone


def _unique_username(username: str, used: set[str]) -> str:
    candidate, number = username, 2
    while candidate.casefold() in used:
        candidate = f"{username}_{number}"
        number += 1
    return candidate


class Command(BaseCommand):
    help = "Limpia un CSV/XLSX de usuarios para import_users."

    def add_arguments(self, parser) -> None:
        parser.add_argument("source", type=str)
        parser.add_argument("-o", "--output", type=str, help="CSV de salida.")
        parser.add_argument("--role", default=UserRole.TECNICO.value,
                            help="Rol para las filas sin rol.")
        parser.add_argument("--dry-run", action="store_true",
                            help="Revisa el archivo sin escribir la salida.")

    def handle(self, *args, **options) -> None:
        source = Path(options["source"])
        if not source.exists():
            raise CommandError("No existe el archivo de origen.")

        default_role = _role(options["role"])
        if default_role is None:
            valid = ", ".join(UserRole.values)
            raise CommandError(f"--role no válido. Roles: {valid}")

        output = Path(options["output"]) if options["output"] else None
        if not options["dry_run"]:
            if output is None:
                raise CommandError("Indica la salida con -o, o usa --dry-run.")
            if output.resolve() == source.resolve():
                raise CommandError("La salida no puede ser el mismo archivo de origen.")

        read = _read_xlsx if source.suffix.lower() == ".xlsx" else _read_csv
        table = read(source)
        if not table:
            raise CommandError("El archivo está vacío.")

        header = [name.lower() for name in table[0]]
        missing = [name for name in _REQUIRED if name not in header]
        if missing:
            raise CommandError(f"Faltan cabeceras: {', '.join(missing)}")

        rows: list[dict[str, str]] = []
        usernames: set[str] = set()
        emails: set[str] = set()
        suffixed = from_email = 0

        for number, values in enumerate(table[1:], start=2):
            row = dict(zip(header, values, strict=False))
            if not any(row.values()):
                continue

            email = _email(_col(row, "email"))
            password = _col(row, "password")
            raw_role = _col(row, "role", "rol")
            role = _role(raw_role) if raw_role else default_role

            reason = None
            if not email:
                reason = "sin correo válido"
            elif email in emails:
                reason = "correo repetido"
            elif not password:
                reason = "sin password"
            elif role is None:
                reason = "rol desconocido"
            if reason:
                self.stderr.write(f"  fila {number}: {reason}, omitida")
                continue

            username = normalize_username(_col(row, "username"))
            if not username:
                username = email.split("@")[0]
                from_email += 1
            unique = _unique_username(username, usernames)
            suffixed += unique != username

            usernames.add(unique.casefold())
            emails.add(email)
            rows.append({
                "username": unique,
                "email": email,
                "password": password,
                "role": str(role),
                "first_name": normalize_text(_col(row, "first_name")),
                "last_name": normalize_text(_col(row, "last_name")),
                "phone": _phone(_col(row, "phone", "telefono")),
                "area": normalize_text(_col(row, "area")),
                "estado": "Activo" if _is_active(_col(row, "estado")) else "Inactivo",
            })

        if options["dry_run"]:
            self.stdout.write(self.style.WARNING("DRY-RUN: no se escribe el archivo."))
        else:
            with output.open("w", encoding="utf-8", newline="") as fh:
                writer = csv.DictWriter(fh, fieldnames=_COLUMNS)
                writer.writeheader()
                writer.writerows(rows)

        self.stdout.write(f"Rol por defecto: {default_role}")
        self.stdout.write(f"Listas para importar: {len(rows)}")
        self.stdout.write(
            f"Usernames con sufijo (el mismo username tenía otro correo): {suffixed}"
        )
        self.stdout.write(f"Usernames tomados del correo (venían vacíos): {from_email}")
