from datetime import datetime, timezone

from sqlalchemy import DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


class Solicitud(Base):
    __tablename__ = "solicitudes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(60), nullable=False)
    telefono: Mapped[str] = mapped_column(String(15), nullable=False)
    materia: Mapped[str] = mapped_column(String(60), nullable=False)
    modalidad: Mapped[str] = mapped_column(String(20), nullable=False)
    profesor: Mapped[str | None] = mapped_column(String(80), nullable=True)
    ciudad: Mapped[str] = mapped_column(String(80), nullable=False)
    notas: Mapped[str | None] = mapped_column(Text, nullable=True)
    creada_en: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
