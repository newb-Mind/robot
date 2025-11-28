# ============================
# Stage 1: Build (의존성 설치 및 앱 빌드)
# ============================
# 1. 빌드 환경 설정
FROM node:22 AS deps

WORKDIR /app
RUN npm install -g pnpm

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/viewer ./apps/viewer
COPY packages ./packages

RUN pnpm install --frozen-lockfile


# ============================
# Stage 2: dev (개발용)
# ============================
FROM deps AS dev
WORKDIR /app

COPY . . 

CMD ["bash"]

# ============================
# Stage 3: builder (프로덕션 빌드) 
# ============================
FROM deps AS builder

# 🌟 1. ARG 변수 재선언 (필수)
ARG VITE_LOG_API
ARG VITE_JOINT_API
ARG VITE_JOINT_WS_URL

# 🌟 2. ENV 설정은 그대로 두고 (pnpm build가 읽을 수 있도록)
ENV VITE_LOG_API=$VITE_LOG_API
ENV VITE_JOINT_API=$VITE_JOINT_API
ENV VITE_JOINT_WS_URL=$VITE_JOINT_WS_URL

COPY . . 

# 🌟 3. RUN 명령 시 변수 명시적 전달 (가장 확실한 방법)
RUN VITE_LOG_API=$VITE_LOG_API \
    VITE_JOINT_API=$VITE_JOINT_API \
    VITE_JOINT_WS_URL=$VITE_JOINT_WS_URL \
    pnpm --filter viewer build

# ============================
# Stage 4: Final (최종 실행 이미지 - 경량화)
# ============================
FROM node:22

WORKDIR /app

RUN npm install -g serve
COPY --from=builder /app/apps/viewer/dist ./

EXPOSE 80
CMD ["serve", "-s", "-l", "80"]