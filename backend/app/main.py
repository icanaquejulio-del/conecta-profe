from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from .config import FRONTEND_ORIGINS
from .database import Base, engine
from .routers import solicitudes

# Crea las tablas si no existen. Para cambios complejos, usar migraciones.
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Conecta Profe API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(solicitudes.router)


@app.get("/api/salud")
def salud():
    return {"estado": "ok"}


@app.get("/admin")
def admin():
    return FileResponse(Path(__file__).resolve().parent / "admin.html")
