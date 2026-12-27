import joblib

from functools import lru_cache
from utils.config import MODELS_DIR


@lru_cache(maxsize=1)
def load_model_artifacts():

    model_path = (
        MODELS_DIR / "demand_forecasting_model.pkl"
    )

    if not model_path.exists():
        raise FileNotFoundError(
            f"Model file not found: {model_path}"
        )

    artifacts = joblib.load(model_path)

    return artifacts