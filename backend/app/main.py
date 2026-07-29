from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.db.session import close_db, connect_db
from app.routers import admin, auth, blogs, hospitals, notifications


@asynccontextmanager
async def lifespan(_: FastAPI):
    await connect_db()
    yield
    await close_db()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/")
    async def root():
        return {"message": "Welcome to Mboacare API"}

    @app.get("/health")
    async def health():
        return {"status": "ok"}

    app.include_router(auth.router)
    app.include_router(hospitals.router)
    app.include_router(blogs.router)
    app.include_router(notifications.router)
    app.include_router(admin.router)
    return app


app = create_app()
