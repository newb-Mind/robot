# backend/joint-service/Dockerfile
# ============================
# Stage 1: deps
# ============================
FROM python:3.11-slim AS deps

WORKDIR /app

RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# requirements.txt 복사 (의존성 설치를 위해 필요)
COPY requirements.txt .

RUN pip install --no-cache-dir --upgrade pip && \
    # requirements.txt 파일로부터 의존성을 설치합니다.
    pip install --no-cache-dir -r requirements.txt
# --- 🚨 중요: 설치 확인 단계 추가 🚨 ---
# uvicorn이 설치된 경로를 출력하여 Stage 1의 성공 여부를 확인
RUN python -c "import uvicorn; print(uvicorn.__file__)"
# ------------------------------------
# ============================
# Stage 2: dev (개발용)
# Stage 2와 Stage 3는 변경이 필요 없습니다. (deps에서 복사하므로)
# ============================
FROM python:3.11-slim AS dev

WORKDIR /app

# Stage 1에서 설치된 모든 의존성 복사
COPY --from=deps /usr/local /usr/local

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

ENV PYTHONPATH=/app:/usr/local/lib/python3.11/site-packages
ENV PATH="/usr/local/bin:${PATH}"
ENV PORT=8000
ENV PYTHONUNBUFFERED=1

COPY app ./app

CMD ["python", "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"]

# ============================
# Stage 3: runtime (배포용)
# ============================
FROM python:3.11-slim AS runtime

WORKDIR /app

# Stage 1에서 설치된 모든 의존성 복사
COPY --from=deps /usr/local /usr/local

RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

COPY app ./app

# 🚨 수정: PYTHONPATH에 site-packages 경로를 명시적으로 추가
ENV PYTHONPATH=/app:/usr/local/lib/python3.11/site-packages
ENV PATH="/usr/local/bin:${PATH}"
ENV PORT=8000
ENV PYTHONUNBUFFERED=1

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

CMD ["python", "-m", "uvicorn", "app.main:app", "--reload", "--host", "0.0.0.0", "--port", "8000"]