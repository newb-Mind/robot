import os
from pydantic import BaseModel

class Settings(BaseModel):
    LOG_SERVICE_URL: str = os.getenv("LOG_SERVICE_URL", "http://log-service:8000/logs")
    WEBSOCKET_INTERVAL_MS: int = 20
 
    
settings = Settings()
