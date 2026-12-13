"""
Точка входа FastAPI-приложения.
В production-режиме раздаёт собранный фронтенд (frontend/dist) как статику
и одновременно обслуживает API на ОДНОМ порту 8000.
Это критично для ngrok: один https-URL работает и для API, и для Mini App.
"""
from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import Base, engine
from routers import auth, benefits, my_benefits, onboarding, recommendations
from seed import seed_benefits

# Создаём таблицы и сидируем данные при первом запуске
Base.metadata.create_all(bind=engine)
with engine.begin() as conn:
    # Используем sessionmaker напрямую для seed-операции вне request-цикла
    from database import SessionLocal
    db = SessionLocal()
    try:
        seed_benefits(db)
    finally:
        db.close()

app = FastAPI(title="MotivUp API", version="1.0.0")

# CORS нужен только для dev-режима, когда фронт на 5173, а бэк на 8000.
# В production они на одном порту, но CORS не мешает.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем роутеры API
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(onboarding.router, prefix="/api/onboarding", tags=["onboarding"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["recommendations"])
app.include_router(benefits.router, prefix="/api/benefits", tags=["benefits"])
app.include_router(my_benefits.router, prefix="/api/my-benefits", tags=["my-benefits"])


# ---------- Раздача статики фронта ----------
# Путь к собранным ассетам Vite (создаются командой `npm run build`)
DIST_DIR = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if DIST_DIR.exists():
    # Монтируем ассеты (js/css/изображения) на /assets
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")

    # Все не-API запросы отдаём index.html (SPA-роутинг через React Router)
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        from fastapi.responses import FileResponse
        # Если запрошен реальный файл — отдаём его
        target = DIST_DIR / full_path
        if target.is_file():
            return FileResponse(target)
        # Иначе — index.html, пусть React Router сам разбирается
        return FileResponse(DIST_DIR / "index.html")