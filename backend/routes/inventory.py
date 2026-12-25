from datetime import date

from fastapi import APIRouter, Query

from routes.sales import validate_dates

from schemas.inventory import InventoryParameters

from services.inventory_service import (
    get_inventory_records,
    get_inventory_summary,
    get_inventory_parameters,
    simulate_inventory
)

router = APIRouter(
    prefix="/api/inventory",
    tags=["Inventory Planning"]
)


@router.get("")
def inventory_records(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None,
    page: int = Query(1, ge=1),
    limit: int = Query(100, ge=1, le=1000)
):
    validate_dates(start_date, end_date)

    return get_inventory_records(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday,
        page,
        limit
    )


@router.get("/summary")
def inventory_summary(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None
):
    validate_dates(start_date, end_date)

    return get_inventory_summary(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )


@router.get("/parameters")
def inventory_parameters():

    return get_inventory_parameters()


@router.post("/simulate")
def inventory_simulation(
    params: InventoryParameters
):
    return simulate_inventory(params)