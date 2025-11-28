from fastapi import FastAPI
from app.routes.logs import router as logs_router
from app.db import init_models
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Log Service API",
    version="1.0.0",
    description="""
**Log Service**

이 서비스는 각 마이크로서비스에서 발생하는 이벤트 및 에러 로그를 수집하고 저장하는 중앙 로그 관리 담당합니다.

━━━━━━━━━━━━━━━━━━━━━━

🔹 주요 기능
- 각 서비스로부터 전달되는 로그 데이터 수신
- ERROR / WARNING / INFO 등 로그 레벨 분리 저장
- 장애 추적 및 디버깅을 위한 이력 관리
- 대시보드 및 모니터링 시스템 연동 기반 제공

🔹 수집 대상 예시
- joint-service의 범위 초과 에러 로그

🔹 사용 시나리오
- 조인트 입력값이 허용 범위(-360 ~ 360)를 벗어난 경우
- 장비 통신 오류 발생 시
- 예외(Exception) 발생 상황 기록

"""
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*" ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def on_startup():
    await init_models()

@app.get("/health")
async def health_check():
    """헬스체크 엔드포인트"""
    return {"status": "healthy", "service": "log-service"}

app.include_router(logs_router)
