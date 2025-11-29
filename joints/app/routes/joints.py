from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
import httpx

from app.db import get_db
from app.crud import get_latest_joint, insert_joint
from app.schemas import JointUpdate, JointResponse
from app.config import settings
from app.state import latest_joints


router = APIRouter(prefix="/api/joints", tags=["Joint"])

def get_invalid_range_msg(idx:int,value:float)-> dict: 
    return( {
        "service": "joint-service",
        "level": "ERROR",
        "event": "joint.out_of_range",
        "message": f"Joint[{idx}] out of range: {value}",
        "ts": datetime.utcnow().isoformat() + "Z"
    })
    

async def send_error_log(payload:dict):
    url = f"{settings.LOG_SERVICE_URL}"
    print(url)
    try:
        async with httpx.AsyncClient(timeout=2) as client:
            await client.post(url, json=payload)
    except:
        pass

@router.get("/",
            summary="조인트 현재 값 조회",
            response_model=JointResponse,)
async def get_joints(db: AsyncSession = Depends(get_db)):
    row = await get_latest_joint(db)

    if row is None:
        return JointResponse(joints=[0,0,0,0,0,0], updatedAt=datetime.utcnow())

    return JointResponse(
        joints=[row.j0, row.j1, row.j2, row.j3, row.j4, row.j5],
        updatedAt=row.created_at
    )


@router.post("/",
             summary="조인트 현재 값 업데이트",
             description="""
각 조인트 값은 반드시 **-360 ~ 360° 범위**여야 합니다.  
범위 초과 시 log-service로 ERROR 로그를 전송합니다.
""",responses={
        400: {
            "description": "Out of range or incorrect data",
            "content": {
                "application/json": {
                    "example": {
                        "detail": "Joint[2] value out of range: 450"
                    }
                }
            }
        }
     }
)
async def update_joints(body: JointUpdate, db: AsyncSession = Depends(get_db)):
    # 1) 범위 체크 + 오류 시 log-service로 전송
    for idx, v in enumerate(body.joints):
        if v < -360 or v > 360:
            await send_error_log(get_invalid_range_msg(idx, v))
            raise HTTPException(
                status_code=400,
                detail=f"Joint[{idx}] out_of_range: {v}"
            )

    # 2) DB INSERT (새로운 row 추가)
    record = await insert_joint(db, body)

    return {
        "status": "ok",
        "updatedAt": record.created_at.isoformat()
    }
