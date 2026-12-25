from datetime import date

from fastapi import APIRouter, Query

from routes.sales import validate_dates

from services.ml_service import (
    get_model_metrics,
    get_best_model,
    get_feature_importance,
    get_feature_categories,
    get_error_analysis
)

router = APIRouter(
    prefix="/api/ml",
    tags=["Machine Learning Analytics"]
)


@router.get("/metrics")
def model_metrics():

    return get_model_metrics()


@router.get("/best-model")
def best_model():

    return get_best_model()


@router.get("/feature-importance")
def feature_importance(
    top_n: int = Query(15, ge=1, le=100)
):

    return get_feature_importance(top_n)


@router.get("/feature-categories")
def feature_categories():

    return get_feature_categories()


@router.get("/error-analysis")
def error_analysis(
    store_id: int | None = None,
    dept_id: int | None = None,
    start_date: date | None = None,
    end_date: date | None = None,
    is_holiday: bool | None = None
):

    validate_dates(start_date, end_date)

    return get_error_analysis(
        store_id,
        dept_id,
        start_date,
        end_date,
        is_holiday
    )