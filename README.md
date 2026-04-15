# Fitness Agent

AI 健身教練 — 透過聊天取得個人化的訓練建議，資料由使用者自行管理。

- **Backend**: FastAPI + LangGraph + Gemini, SQLite
- **Frontend**: React + Vite + shadcn/ui + Tailwind CSS

## Prerequisites

- Python 3.14+ & [uv](https://docs.astral.sh/uv/)
- Node.js 22+

## Getting Started

```bash
git clone <repo-url>
cd fitness-agent
```

### Backend

```bash
cd backend
uv sync
cp .env.example .env   # 填入 GEMINI_API_KEY
uv run uvicorn app.main:app --reload   # http://localhost:8000
```

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```

Frontend dev server 會自動 proxy `/api` 到 backend `localhost:8000`。

## Project Structure

```
backend/
  app/
    main.py          # FastAPI app, lifespan
    config.py        # pydantic-settings (.env)
    database.py      # SQLAlchemy engine/session
    models.py        # ORM models
    schemas.py       # Pydantic schemas
    routers/         # API endpoints (chat, profile, inbody, workouts)
    agent/           # LangGraph agent (graph, tools, prompts)
    services/        # DB query functions
frontend/
  src/
    pages/           # ChatPage, ProfilePage, InBodyPage, WorkoutsPage
    components/ui/   # shadcn/ui components
    lib/api.ts       # API client + SSE streaming
    types/index.ts   # TypeScript interfaces
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key | (required) |
| `DATABASE_URL` | SQLAlchemy DB URL | `sqlite:///./fitness.db` |
