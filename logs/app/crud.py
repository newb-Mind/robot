from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import func, select
from .models import Log
from .schemas import LogCreate

async def create_log(db: AsyncSession, data: LogCreate):
    log = Log(
        service=data.service,
        level=data.level,
        message=data.message,
        event=data.event,
        ts=data.ts
    )
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log

async def get_logs(
    db: AsyncSession,
    service: str = "all",
    level: str = "all",
    start: datetime | None = None,
    end: datetime | None = None,
    query: str | None = None,
    page: int = 1,
    size: int = 50
):
    stmt = select(Log)

    # 공통 필터 적용 (단 한 번)
    if service != "all":
        stmt = stmt.where(Log.service == service)

    if level != "all":
        stmt = stmt.where(Log.level == level)

    if start:
        stmt = stmt.where(Log.created_at >= start)

    if end:
        stmt = stmt.where(Log.created_at <= end)

    if query:
        like_str = f"%{query}%"
        stmt = stmt.where(Log.message.ilike(like_str))

    # ------------ 정렬 ------------
    stmt = stmt.order_by(Log.created_at.desc())

    # ------------ 서브쿼리로 total 계산 ------------
    sub = stmt.subquery()
    count_stmt = select(func.count()).select_from(sub)
    total = await db.scalar(count_stmt)

    # ------------ 페이징 ------------
    offset = (page - 1) * size
    stmt = stmt.offset(offset).limit(size)
    print('==============================')
    print(stmt)
    # ------------ 실행 ------------
    result = await db.execute(stmt)
    items = result.scalars().all()

    return items, total