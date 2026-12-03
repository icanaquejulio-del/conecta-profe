from datetime import datetime
import re

from pydantic import BaseModel, ConfigDict, Field, field_validator

MATERIAS = {"Matemáticas", "Física", "Inglés", "Programación", "Química", "Otra"}
MODALIDADES = {"Virtual", "Presencial"}


class SolicitudCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=60)
    telefono: str = Field(min_length=7, max_length=15)
    materia: str = Field(min_length=2, max_length=60)
    modalidad: str = Field(min_length=3, max_length=20)
    profesor: str | None = Field(default=None, max_length=80)
    ciudad: str = Field(min_length=2, max_length=80)
    notas: str | None = Field(default=None, max_length=300)

    @field_validator("nombre", "ciudad", "materia", "modalidad")
    @classmethod
    def limpiar_obligatorio(cls, value: str) -> str:
        limpio = value.strip()
        if not limpio:
            raise ValueError("Este campo es obligatorio")
        return limpio

    @field_validator("telefono")
    @classmethod
    def validar_telefono(cls, value: str) -> str:
        digitos = re.sub(r"\s+", "", value.strip())
        if not re.fullmatch(r"\d{7,15}", digitos):
            raise ValueError("El WhatsApp debe tener entre 7 y 15 dígitos")
        return digitos

    @field_validator("materia")
    @classmethod
    def validar_materia(cls, value: str) -> str:
        if value not in MATERIAS:
            raise ValueError("Materia no válida")
        return value

    @field_validator("modalidad")
    @classmethod
    def validar_modalidad(cls, value: str) -> str:
        if value not in MODALIDADES:
            raise ValueError("Modalidad no válida")
        return value

    @field_validator("profesor", "notas")
    @classmethod
    def limpiar_opcional(cls, value: str | None) -> str | None:
        if value is None:
            return None
        limpio = value.strip()
        return limpio or None


class SolicitudOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nombre: str
    telefono: str
    materia: str
    modalidad: str
    profesor: str | None
    ciudad: str
    notas: str | None
    creada_en: datetime
