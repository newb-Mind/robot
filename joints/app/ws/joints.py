import asyncio
from fastapi import WebSocket, WebSocketDisconnect

from app.config import settings
from app.state import (get_joint_data)

connected_clients = set()

# 클라이언트에게 주기적으로 데이터를 보내는 별도의 코루틴
async def send_data_periodically(websocket: WebSocket, mode: str, max_step: float):
    try:
        while True:
            # 설정된 간격만큼 대기
            await asyncio.sleep(max_step)
            
            # 현재 모드에 맞는 데이터 가져오기
            joints = get_joint_data(mode)
          
            # 클라이언트에게 데이터 전송
            await websocket.send_json({
                "mode": mode,
                "joints": joints.joints,
                "ts":joints.updated_at.isoformat()
            })
    except WebSocketDisconnect:
        # 연결이 끊어지면 조용히 종료
        pass
    except Exception as e:
        print(f"Periodic send error: {e}")
        pass # 에러 발생 시 처리

async def joint_ws_handler(websocket: WebSocket):
    await websocket.accept()
    connected_clients.add(websocket)
    mode = "DB"
    
    # 설정 가져오기
    MAX_STEP = settings.WEBSOCKET_INTERVAL_MS / 1000

    # 1. 주기적 전송 작업을 시작 (Task 생성)
    send_task = asyncio.create_task(send_data_periodically(websocket, mode, MAX_STEP))
    
    try:
        # 2. 클라이언트로부터 메시지를 수신하는 루프 (모드 변경용)
        while True:
            # 클라이언트 메시지가 올 때까지 대기
            data = await websocket.receive_json()

            if data.get("type") == "set_mode":
                new_mode = data.get("mode", "DB")
                if new_mode != mode:
                    mode = new_mode
                    
                    # 모드가 변경되면 전송 Task를 재시작/업데이트
                    send_task.cancel() # 기존 Task 취소
                    send_task = asyncio.create_task(send_data_periodically(websocket, mode, MAX_STEP))
                    
    except WebSocketDisconnect:
        print("Client disconnected.")
    except Exception as e:
        print(f"Receive loop error: {e}")
        pass
        
    finally:
        # 3. 연결이 끊어지면 모든 작업을 취소하고 클라이언트 목록에서 제거
        send_task.cancel()
        connected_clients.remove(websocket)