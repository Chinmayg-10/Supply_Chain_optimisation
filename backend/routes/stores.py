from fastapi import APIRouter, HTTPException

from services.store_service import (
    get_all_stores,
    get_store_details,
    get_all_departments,
    get_store_departments
)

router = APIRouter(
    prefix="/api",
    tags=["Stores and Departments"]
)


@router.get("/stores")
def all_stores():
    return get_all_stores()


@router.get("/stores/{store_id}")
def store_details(store_id: int):

    store = get_store_details(store_id)

    if store is None:
        raise HTTPException(
            status_code=404,
            detail="Store not found"
        )

    return store


@router.get("/departments")
def all_departments():
    return get_all_departments()


@router.get("/stores/{store_id}/departments")
def store_departments(store_id: int):

    if get_store_details(store_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Store not found"
        )

    return get_store_departments(store_id)