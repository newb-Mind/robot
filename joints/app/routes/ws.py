
from typing import List
from fastapi import APIRouter
from pydantic import BaseModel, Field
from app.config import settings


router = APIRouter(prefix="/ws/joints")

class JointAngles(BaseModel):
    """6축 로봇 관절 각도 데이터"""
    joints: List[float] = Field(
        ..., 
        example=[45.5, 30.2, 60.0, 15.8, 80.3, 25.1],
        description="6개 관절의 현재 각도 (degree)"
    )


class WebSocketConnectionInfo(BaseModel):
    """WebSocket 연결 정보"""
    endpoint: str = Field(example="/ws/joint")
    protocol: str = Field(example="WebSocket")
    connection_url: str = Field(example="ws://localhost:8000/ws/joint")
    update_interval_ms: int = Field(example=100, description="데이터 전송 주기 (밀리초)")
    description: str = Field(
        example="6축 로봇 관절 각도를 실시간으로 스트리밍합니다. 각 관절은 0~90도 범위에서 최대 90도/초 속도로 부드럽게 움직입니다."
    )



@router.get(
    "/info",
    summary="로봇 관절 WebSocket API 정보",
    
    tags=["WebSocket - Robot Joint"],
    response_model=WebSocketConnectionInfo
)
async def get_joint_websocket_info():
    """
        ## 로봇 관절 WebSocket 연결 정보

        실제 WebSocket 연결은 `ws://your-server/ws/joint` 로 해주세요.

        ---

        ### 🎯 특징
        - 6개 관절 각도를 실시간으로 수신
        - 각 관절: 0~90도 범위
        - 최대 각속도: 90도/초
        - 부드러운 보간 적용 (smooth interpolation)

        ---

        ### 📡 연결 예시 (JavaScript)
        ```javascript
        const ws = new WebSocket('ws://localhost:8000/ws/joint');

        ws.onopen = () => {
            console.log('로봇 관절 데이터 스트림 연결됨');
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            console.log('관절 각도:', data.joints);
            console.log('시각:', data.ts);
        };

        ws.onerror = (error) => {
            console.error('WebSocket 에러:', error);
        };

        ws.onclose = () => {
            console.log('연결 종료');
        };
        ```

        ---

        ### 🐍 연결 예시 (Python)
        ```python
        import asyncio
        import websockets
        import json

        async def receive_joint_data():
            uri = "ws://localhost:8000/ws/joint"
            async with websockets.connect(uri) as ws:
                while True:
                    data = await ws.recv()
                    joint_data = json.loads(data)
                    print(f"관절 각도: {joint_data['joints']}")
                    print(f"시각: {joint_data['ts']}")

        asyncio.run(receive_joint_data())
        ```

        ---

        ### 📦 수신 데이터 형식
        ```json
        {
            "joints": [45.5, 30.2, 60.0, 15.8, 80.3, 25.1],
            "ts": "2024-01-15T12:34:56.789000"
        }
        ```

        **필드 설명:**
        - `joints`: 6개 관절의 각도 배열 (degree)
        - `ts`: UTC 시각 (ISO 8601 형식)
    """
   
    return WebSocketConnectionInfo(
        endpoint="/ws/joint",
        protocol="WebSocket",
        connection_url="ws://localhost:8000/ws/joint",
        update_interval_ms=settings.WEBSOCKET_INTERVAL_MS,
        description="6축 로봇 관절 각도를 실시간으로 스트리밍합니다. 각 관절은 0~90도 범위에서 최대 90도/초 속도로 부드럽게 움직입니다."
    )
