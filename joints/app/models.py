from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import Integer, Float, DateTime, func
from app.db import Base

class JointRecord(Base):
    __tablename__ = "joints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    j0: Mapped[float] = mapped_column(Float, nullable=False)
    j1: Mapped[float] = mapped_column(Float, nullable=False)
    j2: Mapped[float] = mapped_column(Float, nullable=False)
    j3: Mapped[float] = mapped_column(Float, nullable=False)
    j4: Mapped[float] = mapped_column(Float, nullable=False)
    j5: Mapped[float] = mapped_column(Float, nullable=False)

    created_at: Mapped[str] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )
