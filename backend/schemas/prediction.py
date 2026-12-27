from datetime import date
from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):

    store_id: int = Field(ge=1)

    dept_id: int = Field(ge=1)

    date: date

    is_holiday: bool = False

    temperature: float

    fuel_price: float = Field(ge=0)

    cpi: float | None = Field(default=None, gt=0)

    unemployment: float | None = Field(
        default=None, ge=0
    )

    markdown1: float | None = None

    markdown2: float | None = None

    markdown3: float | None = None

    markdown4: float | None = None

    markdown5: float | None = None