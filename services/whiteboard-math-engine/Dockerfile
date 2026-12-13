FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8080

WORKDIR /app
COPY services/whiteboard-math-engine/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY services/whiteboard-math-engine/main.py ./
COPY public/eduai-math-engine.py ./eduai_math_engine.py
USER 65534:65534

EXPOSE 8080
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT}"]
