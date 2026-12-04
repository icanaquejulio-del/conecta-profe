import os
from pathlib import Path

from dotenv import load_dotenv

# Carga backend/.env si existe.
BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./solicitudes.db")

FRONTEND_ORIGINS = [
    origen.strip()
    for origen in os.getenv(
        "FRONTEND_ORIGINS",
        "http://127.0.0.1:5500,http://localhost:5500,http://127.0.0.1:8001,http://localhost:8001,https://icanaquejulio-del.github.io",
    ).split(",")
    if origen.strip()
]

# Clave simple para ver solicitudes en el panel /admin.
# Cámbiala en .env antes de usarlo en serio.
ADMIN_CLAVE = os.getenv("ADMIN_CLAVE", "conecta2026")
