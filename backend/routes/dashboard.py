from fastapi import APIRouter
from services.dashboard_service import get_dashboard_summary

router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard"]
)


@router.get("/summary")
def dashboard_summary():
    return get_dashboard_summary()