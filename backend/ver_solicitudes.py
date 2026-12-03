"""Muestra las solicitudes guardadas en la base de datos.

Ejecutar desde la carpeta backend:
    .venv\\Scripts\\python.exe ver_solicitudes.py
"""

import sys

from app.database import SessionLocal
from app.models import Solicitud

# Evita problemas con tildes en la consola de Windows.
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass


def main() -> None:
    db = SessionLocal()
    try:
        solicitudes = db.query(Solicitud).order_by(Solicitud.id.desc()).all()
        if not solicitudes:
            print("No hay solicitudes todavía.")
            return

        for s in solicitudes:
            print("-" * 60)
            print(f"Solicitud #{s.id}")
            print(f"Fecha:      {s.creada_en}")
            print(f"Nombre:     {s.nombre}")
            print(f"WhatsApp:   {s.telefono}")
            print(f"Materia:    {s.materia}")
            print(f"Modalidad:  {s.modalidad}")
            print(f"Profesor:   {s.profesor or 'Sin preferencia'}")
            print(f"Zona:       {s.ciudad}")
            print(f"Notas:      {s.notas or '-'}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
