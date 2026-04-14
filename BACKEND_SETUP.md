# 🔧 Setup Backend - Endpoint de Permisos

## Paso 1: Crear archivo `api/login/routers/permiso_router.py`

Copia y pega el siguiente código en tu backend en la ruta: `back/api/login/routers/permiso_router.py`

```python
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import Optional
from pydantic import BaseModel
from sqlalchemy import text

from core.database_fulltime import get_db as get_db_principal
from core.database_tthh import get_db as get_db_tthh
from ..services.auth_service_v2 import AuthService
from ..models.auth_models import UsuarioSistema, Rol, UsuarioDepartamento

router = APIRouter(tags=["Permisos - Gestión"])

# Modelos
class UsuarioPanelPermisos(BaseModel):
    id: int
    empl_id: Optional[int] = None
    cedula: str
    nombre: str
    apellido: str
    rol: str
    activo: bool
    departamentos: list = []

@router.get("/permisos/usuarios", response_model=dict)
async def listar_usuarios_permisos(
    request: Request,
    db_auth: Session = Depends(get_db_tthh),
    db_principal: Session = Depends(get_db_principal),
    activo: Optional[bool] = None
):
    """Lista todos los usuarios del sistema con datos del empleado para panel de permisos"""
    
    # Verificación de permiso
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    auth_service = AuthService(db_auth, db_principal)
    sesion_data = auth_service.verificar_sesion(token)
    
    if not sesion_data or sesion_data["rol"] not in ["SUPER_ADMIN", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Permiso denegado")
    
    # Query de usuarios
    query = db_auth.query(UsuarioSistema)
    if activo is not None:
        query = query.filter_by(activo=activo)
    
    usuarios = query.all()
    
    resultado = []
    for usuario in usuarios:
        # Obtener datos del empleado desde BD principal
        empleado_data = {
            "empl_id": None,
            "cedula": usuario.cedula,
            "nombre": "N/A",
            "apellido": "N/A"
        }
        
        try:
            # Query a la tabla empleado en BD fulltime
            result = db_principal.execute(
                text(
                    "SELECT empl_id, cedula, nombre, apellido FROM public.empleado WHERE id = :user_id"
                ),
                {"user_id": usuario.id}
            ).fetchone()
            
            if result:
                empleado_data = {
                    "empl_id": result[0],
                    "cedula": result[1],
                    "nombre": result[2],
                    "apellido": result[3]
                }
        except Exception as e:
            print(f"⚠️ Error obteniendo datos de empleado para usuario {usuario.id}: {e}")
        
        # Obtener departamentos
        deptos = db_auth.query(UsuarioDepartamento).filter_by(usuario_id=usuario.id).all()
        
        resultado.append({
            "id": usuario.id,
            "empl_id": empleado_data.get("empl_id"),
            "cedula": empleado_data.get("cedula", usuario.cedula),
            "nombre": empleado_data.get("nombre", "N/A"),
            "apellido": empleado_data.get("apellido", "N/A"),
            "rol": usuario.rol.nombre if usuario.rol else "USER",
            "activo": usuario.activo,
            "departamentos": [
                {
                    "depa_id": d.depa_id, 
                    "depa_nombre": d.depa_nombre, 
                    "es_principal": d.es_principal
                } for d in deptos
            ]
        })
    
    return {
        "success": True,
        "usuarios": resultado,
        "total": len(resultado)
    }


@router.put("/permisos/usuarios/{usuario_id}/rol")
async def cambiar_rol_usuario(
    usuario_id: int,
    rol_nombre: str,
    request: Request,
    db_auth: Session = Depends(get_db_tthh),
    db_principal: Session = Depends(get_db_principal)
):
    """Cambia el rol de un usuario"""
    
    token = request.headers.get("Authorization", "").replace("Bearer ", "")
    auth_service = AuthService(db_auth, db_principal)
    sesion_data = auth_service.verificar_sesion(token)
    
    if not sesion_data or sesion_data["rol"] != "SUPER_ADMIN":
        raise HTTPException(status_code=403, detail="Solo SUPER_ADMIN puede cambiar roles")
    
    usuario = db_auth.query(UsuarioSistema).filter_by(id=usuario_id).first()
    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    
    rol = db_auth.query(Rol).filter_by(nombre=rol_nombre).first()
    if not rol:
        raise HTTPException(status_code=404, detail=f"Rol {rol_nombre} no existe")
    
    usuario.rol_id = rol.id
    db_auth.commit()
    
    return {
        "success": True,
        "mensaje": f"Rol actualizado a {rol_nombre}",
        "usuario_id": usuario_id
    }
```

## Paso 2: Verificar que el router esté importado en `api/login/__init__.py`

Asegúrate de que el archivo `api/login/__init__.py` contenga algo similar a:

```python
from .routers import admin_router
from .routers import permiso_router  # ← AGREGAR ESTA LÍNEA si no existe

__all__ = [
    'admin_router',
    'permiso_router'
]
```

## Paso 3: El main.py ya está configurado

Tu `main.py` YA tiene la configuración correcta:

```python
# ✅ IMPORTAR ROUTER DE PERMISOS
try:
    from api.login.routers import permiso_router
    PERMISO_ROUTER_AVAILABLE = True
    ...
except ImportError as e:
    PERMISO_ROUTER_AVAILABLE = False
    ...

# Router de Permisos
if PERMISO_ROUTER_AVAILABLE and permiso_router:
    app.include_router(
        permiso_router.router,
        prefix="/api/auth/v2",
        tags=["Permisos - Gestión"]
    )
```

## Endpoints disponibles

Una vez creado el router, tendrás disponibles:

- **GET** `/api/auth/v2/permisos/usuarios` - Lista todos los usuarios con datos del empleado
- **PUT** `/api/auth/v2/permisos/usuarios/{usuario_id}/rol?rol_nombre=ADMIN` - Cambia el rol de un usuario

## Frontend

El frontend ya ha sido actualizado para usar:
- `GET /auth/v2/permisos/usuarios` para cargar usuarios
- `PUT /auth/v2/permisos/usuarios/{id}/rol?rol_nombre={rol}` para cambiar roles

## Verificación

Después de crear el archivo, verifica que:

1. ✅ El archivo existe en `back/api/login/routers/permiso_router.py`
2. ✅ El router está importado en `api/login/__init__.py` o `api/login/routers/__init__.py`
3. ✅ Reinicia el servidor backend
4. ✅ En los logs deberías ver: `✅ Router de Permisos incluido`

Si ves un error sobre import, revisa los imports relativos en el archivo.
