import asyncio
import string
from fastapi import FastAPI,WebSocket
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import select, desc

from app.db import init_models, SessionLocal
from app.routes.joints import router as joints_router
from app.ws.joints import joint_ws_handler
from app.models import JointRecord
from app.state import latest_joints, update_ws_random_state
from datetime import datetime
from app.config import settings
from app.routes.joints import send_error_log
from starlette import status
app = FastAPI(
      title="Joint Service API",
    version="1.0.0",
    description="""
**Joint Service**

이 서비스는 로봇 조인트의 상태를 관리하고 실시간 전송을 담당합니다.

━━━━━━━━━━━━━━━━━━━━━━

🔹 **WebSocket**
- Endpoint: `ws://<HOST>:8000/ws/joints`
- Interval: **20ms**
- Format:
  {
    "joints": [10,20,30,40,50,60],
    "ts": "2025-01-01T12:00:00Z"
  }

🔹 **REST API**
- GET /api/joints → 현재 조인트 값 조회
- POST /api/joints → 조인트 값 수정

🔹 **Options**
- RANDOM_MODE 활성 시 자동 값 생성
- WebSocket 구독자에게만 push
"""
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
def get_invalid_format_msg(err:string)-> dict:
    return( {
        "service": "joint-service",
        "level": "ERROR",
        "event": "joint.out_of_range",
        "message": err,
        "ts": datetime.utcnow().isoformat() + "Z"
    })
    
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc: RequestValidationError):
    errors = exc.errors()
    for err in errors:
        loc = err["loc"]
        msg = err["msg"]
        await send_error_log(get_invalid_format_msg(msg))

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": "Invalid joints payload", "errors": errors},
    )


@app.on_event("startup")
async def on_startup():
    await init_models()
    #await send_log("joint-service", "INFO", "joint.startup","Joint service started")
    # 최신값 로드해서 캐시에 넣기
    async with SessionLocal() as db:
        stmt = select(JointRecord).order_by(desc(JointRecord.created_at)).limit(1)
        res = await db.execute(stmt)
        row = res.scalar_one_or_none()

        if row:
            # 💡 DB에서 가져온 created_at 시각을 캐시에 함께 업데이트
            latest_joints.update(
                joints=[row.j0, row.j1, row.j2, row.j3, row.j4, row.j5],
                updated_at=row.created_at # DB 시각 사용
            )
        else:
            # 💡 DB에 레코드가 없으면 0으로 초기화하고, 시각은 현재 시각 (None 전달)
            latest_joints.update(
                joints=[0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
                updated_at=None # JointState.update() 내에서 now() 사용
            )
    asyncio.create_task(
        update_ws_random_state(settings.WEBSOCKET_INTERVAL_MS)
    )
    print("WS Random Update Task started.")

# WebSocket
@app.websocket("/ws/joints")
async def websocket_endpoint(websocket: WebSocket):
    await joint_ws_handler(websocket)

@app.get("/health")
async def health_check():
    """헬스체크 엔드포인트"""
    return {"status": "healthy", "service": "joint-service"}

app.include_router(joints_router)