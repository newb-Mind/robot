# 1. Robot Joint & Log System – Monorepo Project

본 프로젝트는 **FastAPI 기반 MSA**, **WebSocket 실시간 Joint Streaming**,  
**Three.js + URDF 기반 로봇 3D Viewer**, **로그 수집/조회 시스템**,  
**Docker 기반 배포 환경**, **GitHub Actions CI/CD**를 포함한 웹 개발 평가 프로젝트입니다.

---

# 2. 전체 프로젝트 구조

```
C:.
├─.github/                     # GitHub Actions CI/CD workflow
│   └─workflows/
│
├─database/                    # PostgreSQL 초기화 스크립트 (init/)
│   └─init/
│
├─front/                       # Frontend Monorepo (Vite + React + pnpm)
│   ├─apps/
│   │   └─viewer/              # Joint Viewer + Log Viewer (Three.js + WebSocket)
│   │       ├─public/
│   │       │   └─urdf/        # 로봇 모델(meshes 포함)
│   │       └─src/
│   │           ├─features/
│   │           │   ├─joint/   # Joint Viewer UI + RobotCanvas
│   │           │   └─log/     # Log Viewer (filter, table, pagination)
│   │           ├─pages/
│   │           │   ├─JointViewerPage/
│   │           │   └─LogViewerPage/
│   │           └─store/       # Redux Toolkit slices
│   │
│   └─packages/
│       └─components/          # 공통 UI 컴포넌트 (Pagination, Modal, Toast 등)
│           ├─pagination/
│           ├─date-range-picker/
│           ├─icons/
│           ├─modal/
│           └─toast/
│
├─joints/                      # Joint-Service (FastAPI)
│   └─app/
│       ├─routes/
│       └─ws/                  # WebSocket /ws/joints
│
├─logs/                        # Log-Service (FastAPI)
│   └─app/
│       └─routes/
│
│─docker-compose.yml           # 공통 서비스 실행 (DB + Backend + Frontend)
└─docker-compose.prod.yml      # 배포 서비스 실행 (DB + Backend + Frontend)
```

---

# 3. 주요 구성 요소 설명

## Joint-Service (`/joints`)
FastAPI 기반 로봇 조인트 관리 서비스

- `GET /api/joints` — 현재 조인트 값 조회  
- `POST /api/joints` — 조인트 수정  
- `WebSocket /ws/joints` — 20ms 간격 실시간 조인트 스트림  
  - mode 지원: **DB / RANDOM**
  - `set_mode` 값을 WebSocket 메시지로 전송하면 해당 타입으로 동작
  - RANDOM: 0 ~ 90° 범위 랜덤 생성
  - DB: 최근 DB에 적재된 joints 값을 전송

- 조인트 값 범위(-360 ~ 360) 벗어나면 Log-Service로 ERROR 로그 전송  

---

## Log-Service (`/logs`)
통합 로깅 서비스

- `POST /api/logs` — 로그 생성  
- `GET /api/logs` — 검색/필터/페이징  
- `GET /api/logs/export` — CSV 다운로드  

---

## Frontend Monorepo (`/front`)

### 주요 앱  
#### **Viewer App (/front/apps/viewer)**
- 6축 또는 7축 로봇 URDF 로딩  
- Three.js로 실시간 조인트 동기화  
- 슬라이더/입력창으로 로봇 관절 제어  
- 로그 테이블: 검색 / 필터 / 페이징 / CSV Export / row 더블클릭시 modal 상세보기 지원 
- api를 통한 통신 결과 toast 알림
---

# 4. 로컬 실행 방법

## 1️) Backend 실행

### Joint-Service
```bash
cd joints
pip install -r requirements.txt
uvicorn app.main:app --reload --port 38001
```

### Log-Service
```bash
cd logs
pip install -r requirements.txt
uvicorn app.main:app --reload --port 38002
```

---

## 2️) Frontend 실행 (pnpm)

```bash
cd front
pnpm install
pnpm --filter viewer dev
```

브라우저에서 확인:  
👉 http://localhost:38000

---

# 5. Docker 실행 방법

## Docker Compose - 빌드
```bash
docker-compose build -f docekr-compose.yaml -f docker-comose.prod.yaml build --no-cache
```

## Docker Compose - 실행
```bash
docker-compose -f docekr-compose.yaml -f docker-comose.prod.yaml up -d
```

## 접속 주소

| 서비스 | URL |
|--------|------|
| Joint-Service API | http://localhost:38001 |
| Joint-Service Swagger | http://localhost:38001/docs |
| Log-Service API | http://localhost:38002 |
| Log-Service Swagger | http://localhost:38002/docs |
| Viewer Frontend | http://localhost:38000 |

---

# 6. CI/CD (GitHub Actions)

- main 브랜치 push 시 자동 실행  
- 프론트엔드 빌드 (Docker 기반)
- 백엔드(joint-service / log-service) 빌드
- 데이터베이스 이미지 빌드
- docker-compose.prod 환경 검증
- Release ZIP 생성
- GitHub Release 자동 생성

---

# 7. API 문서 URL

### Joint-Service  
- Swagger: http://localhost:38001/docs  
- WebSocket: ws://localhost:38001/ws/joints  

### Log-Service  
- Swagger: http://localhost:38002/docs  
- CSV Export: http://localhost:38002/api/logs/export  

---

# 8. 환경 변수 예시 (`.env.example`)

```
# DB 정보
POSTGRES_USER=admin
POSTGRES_PASSWORD=admin123
POSTGRES_DB=logs


BASE_URL=192.168.1.92

## 외부 오픈 포트
HOST_PORT_DATABASE=34321 #Database
HOST_PORT_FRONTEND=38000 # Frontend
HOST_PORT_LOG=38002 # Logs
HOST_PORT_JOINT=38001 #Joints


## REST API 
# Logs
VITE_LOG_API=http://${BASE_URL}:${HOST_PORT_LOG}
# Joints
VITE_JOINT_API=http://${BASE_URL}:${HOST_PORT_JOINT}
VITE_JOINT_WS_URL=ws://${BASE_URL}:${HOST_PORT_JOINT}/ws/joints

## 내부에서 사용
DATABASE_URL=postgresql+asyncpg://admin:admin123@database:5432/logs
LOG_SERVICE_URL=http://log-service:8000/api/logs
```

---
