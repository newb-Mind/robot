import csv
import io

from datetime import datetime
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.crud import create_log, get_logs
from app.schemas import LogCreate, LogResponse,LogListResponse

router = APIRouter(prefix="/api/logs", tags=["Logs"])

@router.post("",summary="로그 등록", response_model=LogResponse)
async def write_log(data:LogCreate, db: AsyncSession = Depends(get_db)):
 
    return await create_log(db, data)

@router.get("",  summary="로그 조회(필터링 및 Pagination 지원)",
response_model=LogListResponse)
async def list_logs(
    service: str = "all",
    level: str = "all",
    start: datetime | None = None,
    end: datetime | None = None,
    query: str | None = None,
    page: int = 1,
    size: int = 50,
    db: AsyncSession = Depends(get_db),
):
    items, total = await get_logs(
        db=db,
        service=service,
        level=level,
        start=start,
        end=end,
        query=query,
        page=page,
        size=size,
    )

    return LogListResponse(
        items=items,
        page=page,
        size=size,
        total=total
    )

@router.get("/export",summary="로그 CSV 추출",)
async def export_logs_csv(
    service: str = "all",
    level: str = "all",
    start: datetime | None = None,
    end: datetime | None = None,
    query: str | None = None,
    page: int = 1,
    size: int = 50,
    db: AsyncSession = Depends(get_db),
):
    items, _ = await get_logs(
        db=db,
        service=service,
        level=level,
        start=start,
        end=end,
        query=query,
        page=page,
        size=size,  # 실질적으로 전체
    )
    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow(["ts", "level", "service", "event", "message", "createdAt"])

    for row in items:
        writer.writerow([
            row.ts.isoformat(),
            row.level,
            row.service,
            row.event,
            row.message,
            row.created_at.isoformat()
        ])

    output.seek(0)

    return StreamingResponse(
        output,
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=logs.csv"
        }
    )