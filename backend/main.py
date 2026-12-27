from fastapi import FastAPI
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
app = FastAPI(
    title="Supply Chain Optimization API",
    description="Retail Demand Forecasting and Inventory Planning",
    version="1.0.0"
)

@app.get("/")
def root():
    return {
        "message": "Supply Chain Optimization API",
        "status": "running"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.get("/api/test-data")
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