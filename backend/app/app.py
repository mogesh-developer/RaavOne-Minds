

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.V1.api import api_router
from app.routes import chat

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):.*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(
    api_router,
    prefix="/api/v1"
)
app.include_router(
    chat.router,
    prefix="/api/v1/chat",
    tags=["Chat"]
)

# Alias main to app so that `uvicorn app.app:main` command works as well
main = app