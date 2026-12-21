from fastapi import FastAPI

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