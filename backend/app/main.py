from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.agent.graph import close_checkpointer, init_checkpointer
from app.database import Base, engine
from app.models import InBodyLog, Profile, WorkoutSet  # noqa: F401 — register models with Base
from app.routers import chat, inbody, profile, workouts


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    await init_checkpointer()
    yield
    await close_checkpointer()


app = FastAPI(title="Fitness AI Agent", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(profile.router)
app.include_router(inbody.router)
app.include_router(workouts.router)
app.include_router(chat.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
