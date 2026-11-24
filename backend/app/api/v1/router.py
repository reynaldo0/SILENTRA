from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    chronology,
    dossier,
    evidence,
    support,
    verify,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(evidence.router)
api_router.include_router(chronology.router)
api_router.include_router(dossier.router)
api_router.include_router(verify.router)
api_router.include_router(support.router)
