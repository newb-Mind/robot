import asyncio
from datetime import datetime, timezone
from typing import List ,Optional
from app.config  import settings
import random

def get_joint_data(mode: str):
    if mode.upper() == "RANDOM":
        return latest_ws_joints

    return latest_joints


class JointState:
    def __init__(self, size: int = 6):
        self.joints: List[float] = [0.0] * size
        self.updated_at: datetime = datetime.now(timezone.utc)
    
    def update(self, joints: List[float], updated_at: Optional[datetime] = None): # 👈 기본값 = None 설정
        # 1. 길이 검증
        if len(joints) != len(self.joints):
            raise ValueError(f"Expected {len(self.joints)} joints, got {len(joints)}")

        # 2. 상태 업데이트 (joints)
        self.joints = list(joints)
        
        # 3. updated_at 설정 (옵션 처리)
        if updated_at is None:
            # updated_at이 없으면 현재 시각 사용
            self.updated_at = datetime.now(timezone.utc)
        else:
            # updated_at이 있으면 그 값을 사용
            self.updated_at = updated_at

    def get_joints(self) -> List[float]:
        return self.joints
    def get_ts(self)-> datetime:
        return self.ts


# 최신 joint 값 캐시
# DB용 최신 상태 캐시 (API POST/GET용)
latest_joints =JointState()
# WebSocket 전용 상태 캐시 (RANDOM 데이터 스트리밍용)
latest_ws_joints =JointState()


# 주기적으로 latest_ws_random_joints를 업데이트하는 함수
async def update_ws_random_state(interval_ms: int):
    max_step = interval_ms/ 1000
    while True:
        await asyncio.sleep(max_step) 

        random_data = [round(random.uniform(0, 90), 2) for _ in range(6)]
        
        latest_ws_joints.update(
            joints=random_data,
            updated_at=None 
        )
        # print(f"WS Random updated at: {latest_ws_random_joints.updated_at}") # 디버그용
