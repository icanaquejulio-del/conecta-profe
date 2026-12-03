# Backend — Conecta Profe

API simple con **FastAPI + SQLAlchemy** para guardar solicitudes del formulario.

## 1) Crear entorno e instalar

Desde la carpeta `backend`:

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe" -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## 2) Configurar variables

Copia `.env.example` a `.env`.

- **Prueba rápida**: deja SQLite como está.
- **PostgreSQL**: instala el driver y cambia `DATABASE_URL`.

```powershell
pip install psycopg[binary]
```

Ejemplo PostgreSQL:

```env
DATABASE_URL=postgresql+psycopg://usuario:contraseña@localhost:5432/conecta_profe
```

## 3) Encender el backend

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

Prueba: http://127.0.0.1:8000/api/salud

## 4) Encender el frontend

En otra terminal, desde la carpeta principal del proyecto:

```powershell
& "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe" -m http.server 8001
```

Abre: http://127.0.0.1:8001

El frontend envía las solicitudes a `http://127.0.0.1:8000/api/solicitudes`.
