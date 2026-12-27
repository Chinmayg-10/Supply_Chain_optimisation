import pandas as pd

from fastapi import APIRouter, HTTPException

from schemas.prediction import PredictionRequest

from services.prediction_service import (
    generate_prediction
)

from services.model_service import (
    load_model_artifacts
)


router = APIRouter(
    prefix="/api/predictions",
    tags=["Live ML Predictions"]
)


@router.get("/status")
def model_status():

    try:

        artifacts = load_model_artifacts()

        last_date = pd.to_datetime(
            artifacts["sales_history"]["Date"]
        ).max()

        return {
            "status": "ready",

            "model": type(
                artifacts["model"]
            ).__name__,

            "total_features": len(
                artifacts["feature_cols"]
            ),

            "last_historical_date": str(
                last_date.date()
            ),

            "next_prediction_date": str(
                (
                    last_date
                    + pd.Timedelta(weeks=1)
                ).date()
            )
        }

    except FileNotFoundError:

        raise HTTPException(
            status_code=503,
            detail="Trained model file unavailable"
        )


@router.post("/predict")
def predict(params: PredictionRequest):

    try:

        return generate_prediction(params)

    except FileNotFoundError:

        raise HTTPException(
            status_code=503,
            detail="Trained model file unavailable"
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )