from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from ..config import ADMIN_CLAVE
from ..database import get_db
from ..models import Solicitud
from ..schemas import SolicitudCreate, SolicitudOut

router = APIRouter(prefix="/api/solicitudes", tags=["solicitudes"])


@router.post("", response_model=SolicitudOut, status_code=201)
def crear_solicitud(datos: SolicitudCreate, db: Session = Depends(get_db)):
    solicitud = Solicitud(**datos.model_dump())
    db.add(solicitud)
    db.commit()
    db.refresh(solicitud)
    return solicitud


@router.get("", response_model=list[SolicitudOut])
def listar_solicitudes(
    db: Session = Depends(get_db),
    x_admin_clave: str | None = Header(default=None),
):
    if x_admin_clave != ADMIN_CLAVE:
        raise HTTPException(status_code=401, detail="Clave de administrador incorrecta")

    return db.query(Solicitud).order_by(Solicitud.id.desc()).all()
