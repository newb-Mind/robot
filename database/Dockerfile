# database/Dockerfile
FROM postgres:16

# 초기 schema / seed 넣고 싶으면 여기에 복사
COPY init/*.sql /docker-entrypoint-initdb.d/

ARG POSTGRES_USER
ARG POSTGRES_PASSWORD
ARG POSTGRES_DB

ENV POSTGRES_USER=${POSTGRES_USER}
ENV POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
ENV POSTGRES_DB=${POSTGRES_DB}

# 환경 변수는 docker-compose에서 주입
EXPOSE 5432
