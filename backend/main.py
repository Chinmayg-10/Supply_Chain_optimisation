from fastapi import FastAPI
from utils.config import (
    APP_NAME,
    APP_VERSION,
    FRONTEND_URL
)
from services.data_service import (
    load_historical_sales,
    load_forecasts,
    load_inventory,
    load_stores
)
from routes.dashboard import router as dashboard_router
from routes.stores import router as stores_router
from routes.sales import router as sales_router
from routes.forecast import router as forecasts_router
from routes.inventory import router as inventory_router
from routes.ml import router as ml_router
from routes.reports import router as reports_router
from routes.predictions import router as predictions_router
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI(
    title=APP_NAME,
    description="Retail Demand Forecasting and Inventory Planning",
    version=APP_VERSION
)

@app.get("/", tags=["System"])
def root():

    return {
        "message": APP_NAME,
        "version": APP_VERSION,
        "status": "running"
    }

@app.get("/health", tags=["System"])
def health_check():
    return {"status": "healthy"}

@app.get("/api/test-data", tags=["System"])
def test_data():

    return {
        "historical_records": len(load_historical_sales()),
        "forecast_records": len(load_forecasts()),
        "inventory_records": len(load_inventory()),
        "total_stores": len(load_stores())
    }
app.include_router(dashboard_router)
app.include_router(stores_router)
app.include_router(sales_router)
app.include_router(forecasts_router)
app.include_router(inventory_router)
app.include_router(ml_router)
app.include_router(reports_router)
app.include_router(predictions_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)