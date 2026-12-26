"""API exceptions."""

from rest_framework import status
from rest_framework.exceptions import APIException


class Conflict(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = "No se puede completar la operación por un conflicto de datos."
    default_code = "conflict"
