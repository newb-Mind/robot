from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import Integer, String, DateTime, func
from .db import Base

class Log(Base):
    __tablename__ = "logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    service: Mapped[str] = mapped_column(String(100), index=True)
    level: Mapped[str] = mapped_column(String(20))
    event: Mapped[str ] = mapped_column(String(255), index=True)
    message: Mapped[str] = mapped_column(String(500))
    ts: Mapped[str] = mapped_column(  DateTime(timezone=True))
    created_at: Mapped[str] = mapped_column(  DateTime(timezone=True), server_default=func.now())
