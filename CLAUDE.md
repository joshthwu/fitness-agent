# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Fitness AI agent — a chatbot that provides fitness advice backed by user data. Users manage their profile, InBody measurements, and workout records via CRUD pages; the AI reads this data through LangGraph tool-use to give personalized suggestions.

Tech stack: FastAPI + LangGraph + Gemini (backend), React (frontend, TBD), SQLite.

## Monorepo Structure

- `backend/` — FastAPI application
- `frontend/` — React app (not yet created)

## Development Setup

Python 3.14 required. Uses **uv** for package management.

```bash
# Backend
cd backend
uv sync                                          # Install dependencies
uv run uvicorn app.main:app --reload              # Dev server on :8000

# API docs
open http://localhost:8000/docs                   # Swagger UI
```

## Backend Architecture (`backend/app/`)

- `main.py` — FastAPI app, lifespan (auto-creates DB tables), CORS
- `config.py` — `Settings` via pydantic-settings, loads `.env`
- `database.py` — SQLAlchemy engine/session, `get_db` dependency
- `models.py` — ORM: `Profile`, `InBodyLog`, `WorkoutSet`
- `routers/` — API endpoints (chat, profile, inbody, workouts)
- `agent/` — LangGraph agent: graph definition, read-only tools, prompts
- `services/` — DB query/mutation functions used by routers and agent tools

## Key Design Decisions

- **LLM is read-only**: LLM tools can only query the DB, never write. All mutations go through REST CRUD endpoints.
- **LangGraph manages agent flow**: StateGraph with ToolNode handles the tool-calling loop and streaming. AsyncSqliteSaver checkpointer persists conversation state per thread.
- **Synchronous SQLAlchemy**: SQLite doesn't benefit from async I/O. Migrate to async engine when switching to MySQL.
- **RPE scale (1-10)** for workout intensity instead of text labels. The LLM translates between RPE numbers and Chinese descriptors (暖身/輕鬆/保留次數/疲累/力竭) in conversation.

## Database

SQLite (`fitness.db`), three tables:
- `profile` — single-row user info with free-text `notes` field
- `inbody_logs` — InBody measurements indexed by `measured_at`
- `workout_sets` — per-set records indexed by `performed_at` and `muscle_group`

`muscle_group` values: chest, back, shoulder, legs, arms, core, cardio, other

## API Endpoints

- `POST /api/chat` — SSE streaming chat (sends `thread_id` to continue conversations)
- `GET/PUT /api/profile` — Single-row profile upsert
- `GET/POST/PUT/DELETE /api/inbody` — InBody log CRUD
- `GET/POST/PUT/DELETE /api/workouts` — Workout set CRUD
- `GET /api/health` — Health check

## Agent Tools (read-only)

Defined in `agent/tools.py`, available to LLM during chat:
- `get_profile` — user profile and fitness goals
- `query_workouts` — filter by muscle_group, days, exercise_name
- `get_workout_summary` — aggregate stats per muscle group
- `get_inbody_trend` — body composition over time
- `get_recent_activity` — combined recent workouts + inbody

## Environment Variables

Copy `backend/.env.example` to `backend/.env`:
- `GEMINI_API_KEY` — Google Gemini API key
- `DATABASE_URL` — defaults to `sqlite:///./fitness.db`
