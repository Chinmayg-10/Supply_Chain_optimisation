from pydantic import BaseModel, Field


class InventoryParameters(BaseModel):

    average_unit_price: float = Field(
        default=20, gt=0
    )

    lead_time_weeks: int = Field(
        default=2, ge=1, le=52
    )

    service_level: float = Field(
        default=0.95, ge=0.50, le=0.999
    )

    review_period_weeks: int = Field(
        default=1, ge=1, le=52
    )

    store_id: int | None = None

    dept_id: int | None = None