from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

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
