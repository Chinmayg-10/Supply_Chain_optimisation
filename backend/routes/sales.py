from datetime import date
from typing import Literal

from fastapi import APIRouter, Query, HTTPException

from services.sales_service import (
    get_sales_records,
    get_sales_summary,
    get_sales_trend
)

router = APIRouter(
    prefix="/api/sales",
    tags=["Historical Sales"]
)


def validate_dates(start_date, end_date):
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date must be before or equal to end date"
        )


@router.get("")
def sales_records(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(100, ge=1, le=1000)
):
    validate_dates(start_date, end_date)

    return get_sales_records(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday,
        page,
        limit
    )


@router.get("/summary")
def sales_summary(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None
):
    validate_dates(start_date, end_date)

    return get_sales_summary(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )


@router.get("/trend")
def sales_trend(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None,
    frequency: Literal[
        "weekly", "monthly", "yearly"
    ] = "weekly"
):
    validate_dates(start_date, end_date)

    return get_sales_trend(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday,
        frequency
    )