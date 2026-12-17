from django.db import models


class SignatureRole(models.TextChoices):

    TECHNICIAN = "TECHNICIAN"

    ENGINEER = "ENGINEER"

    CLIENT = "CLIENT"

    SUPERVISOR = "SUPERVISOR"
