# StoryVibe Backend 1.0

FastAPI + SQLite backend for StoryVibe MVP.

## 1) Install

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

## 2) Configure

```bash
copy .env.example .env
```

You can keep `KIMI_API_KEY` empty at first. Backend will run in mock mode.

## 3) Run

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Open docs:

- http://localhost:8000/docs

## 4) MVP Endpoints

- `GET /health`
- `POST /api/v1/sessions`
- `GET /api/v1/sessions/{session_id}`
- `GET /api/v1/sessions/{session_id}/messages`
- `POST /api/v1/sessions/{session_id}/chat`
- `POST /api/v1/sessions/{session_id}/autosave`
- `POST /api/v1/scripts/{script_id}/versions`
- `GET /api/v1/scripts/{script_id}/versions`

## 5) How Kimi Integration Works

- If `KIMI_API_KEY` exists, backend calls Kimi `/chat/completions`.
- If not, backend returns deterministic mock text, so frontend flow can still run end-to-end.

