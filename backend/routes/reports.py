from datetime import date
from typing import Literal

from fastapi import APIRouter, HTTPException

from routes.sales import validate_dates

from services.report_service import (
    get_available_reports,
    generate_report
)

router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)


@router.get("/available")
def available_reports():

    return get_available_reports()


@router.get("/{report_type}")
def download_report(
    report_type: Literal[
        "sales",
        "forecasts",
        "inventory",
        "model-performance",
        "feature-importance",
        "comparison"
    ],
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None
):

    validate_dates(start_date, end_date)

    if report_type in [
        "model-performance",
        "feature-importance"
    ] and any(
        value is not None for value in [
            store_id,
            dept_id,
            start_date,
            end_date,
            is_holiday
        ]
    ):
        raise HTTPException(
            status_code=400,
            detail="This report does not support filters"
        )

    return generate_report(
        report_type,
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )