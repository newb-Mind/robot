from pydantic import BaseModel
from datetime import datetime

class LogCreate(BaseModel):
    service: str
    level: str
    message: str
    event:str
    ts:datetime

class LogResponse(BaseModel):
    id: int
    service: str
    level: str
    event: str | None = None
    message: str
    ts: datetime | None = None
    created_at: datetime

    class Config:
        from_attributes = True

class LogListResponse(BaseModel):
    items: list[LogResponse]
    page: int
    size: int
    total: int