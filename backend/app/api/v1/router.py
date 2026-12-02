from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin,
    auth,
    chronology,
    dossier,
    evidence,
    handoff,
    mitra,
    support,
    triage,
    verify,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(evidence.router)
api_router.include_router(chronology.router)
api_router.include_router(dossier.router)
api_router.include_router(handoff.router)
api_router.include_router(mitra.router)
api_router.include_router(admin.router)
api_router.include_router(verify.router)
api_router.include_router(support.router)
api_router.include_router(triage.router)
