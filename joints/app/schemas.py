from pydantic import BaseModel, Field
from typing import List
from datetime import datetime

class JointResponse(BaseModel):
    joints: list[float] = Field(..., example=[10.25, -5.12, 40.00, 12.33, 0.00, 0.00])
    updatedAt: datetime = Field(..., example="2025-01-01T12:00:00.000Z")

class JointUpdate(BaseModel):
    joints: List[float] = Field(..., 
        min_items=6, max_items=6,
        example=[0, 30, -45, 90, -120, 180],
        description="각 조인트 값 (단위: °)",)