import json
from datetime import datetime
from typing import Any

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, engine, get_db
from .models import MessageModel, ScriptModel, ScriptVersionModel, SessionModel
from .schemas import (
    AutosaveRequest,
    ChatResponse,
    FollowUpOption,
    FollowUpUI,
    HealthResponse,
    MessageCreateRequest,
    MessageItem,
    ScriptResponse,
    ScriptVersionCreateRequest,
    ScriptVersionItem,
    SessionCreateRequest,
    SessionResponse,
)
from .services.agent_orchestrator import AgentOrchestrator
from .services.kimi_client import KimiClient

app = FastAPI(title=settings.app_name)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = AgentOrchestrator()
kimi = KimiClient()


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


@app.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse()


@app.post("/api/v1/sessions", response_model=SessionResponse)
def create_session(payload: SessionCreateRequest, db: Session = Depends(get_db)) -> SessionResponse:
    row = SessionModel(
        title=payload.title,
        user_profile_json=json.dumps(payload.user_profile, ensure_ascii=False),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return to_session_response(row)


@app.get("/api/v1/sessions/{session_id}", response_model=SessionResponse)
def get_session(session_id: str, db: Session = Depends(get_db)) -> SessionResponse:
    row = db.get(SessionModel, session_id)
    if not row:
        raise HTTPException(status_code=404, detail="session not found")
    return to_session_response(row)


@app.get("/api/v1/sessions/{session_id}/messages", response_model=list[MessageItem])
def list_messages(session_id: str, db: Session = Depends(get_db)) -> list[MessageItem]:
    _require_session(db, session_id)
    rows = (
        db.query(MessageModel)
        .filter(MessageModel.session_id == session_id)
        .order_by(MessageModel.created_at.asc())
        .all()
    )
    return [to_message_item(r) for r in rows]


@app.post("/api/v1/sessions/{session_id}/chat", response_model=ChatResponse)
async def chat(session_id: str, payload: MessageCreateRequest, db: Session = Depends(get_db)) -> ChatResponse:
    _require_session(db, session_id)
    intent = agent.detect_intent(payload.message)
    system_prompt = agent.build_system_prompt(intent, payload.style_preferences, payload.assets)

    user_msg = MessageModel(
        session_id=session_id,
        role="user",
        content=payload.message,
        intent_label=intent,
    )
    db.add(user_msg)
    db.commit()
    turn_index = (
        db.query(MessageModel)
        .filter(MessageModel.session_id == session_id, MessageModel.role == "user")
        .count()
    )

    assistant_text, mode = await kimi.generate(system_prompt, payload.message)
    assistant_msg = MessageModel(
        session_id=session_id,
        role="assistant",
        content=assistant_text,
        intent_label=intent,
    )
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return ChatResponse(
        session_id=session_id,
        intent_label=intent,
        assistant_message=to_message_item(assistant_msg),
        used_model=kimi.model,
        mode=mode,
        follow_up=build_follow_up_ui(intent, turn_index),
    )


@app.post("/api/v1/sessions/{session_id}/autosave", response_model=ScriptResponse)
def autosave_script(session_id: str, payload: AutosaveRequest, db: Session = Depends(get_db)) -> ScriptResponse:
    _require_session(db, session_id)
    script = (
        db.query(ScriptModel)
        .filter(ScriptModel.session_id == session_id)
        .order_by(ScriptModel.updated_at.desc())
        .first()
    )
    if not script:
        script = ScriptModel(
            session_id=session_id,
            title=payload.title,
            latest_content_json=json.dumps(payload.draft_json, ensure_ascii=False),
        )
        db.add(script)
    else:
        script.title = payload.title
        script.latest_content_json = json.dumps(payload.draft_json, ensure_ascii=False)
        script.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(script)
    return to_script_response(script)


@app.post("/api/v1/scripts/{script_id}/versions", response_model=ScriptVersionItem)
def create_script_version(
    script_id: str, payload: ScriptVersionCreateRequest, db: Session = Depends(get_db)
) -> ScriptVersionItem:
    script = db.get(ScriptModel, script_id)
    if not script:
        raise HTTPException(status_code=404, detail="script not found")

    row = ScriptVersionModel(
        script_id=script_id,
        version_tag=payload.version_tag,
        summary=payload.summary,
        content_json=json.dumps(payload.content_json, ensure_ascii=False),
    )
    script.latest_content_json = row.content_json
    script.updated_at = datetime.utcnow()

    db.add(row)
    db.commit()
    db.refresh(row)
    return to_script_version_item(row)


@app.get("/api/v1/scripts/{script_id}/versions", response_model=list[ScriptVersionItem])
def list_script_versions(script_id: str, db: Session = Depends(get_db)) -> list[ScriptVersionItem]:
    script = db.get(ScriptModel, script_id)
    if not script:
        raise HTTPException(status_code=404, detail="script not found")
    rows = (
        db.query(ScriptVersionModel)
        .filter(ScriptVersionModel.script_id == script_id)
        .order_by(ScriptVersionModel.created_at.desc())
        .all()
    )
    return [to_script_version_item(r) for r in rows]


def _require_session(db: Session, session_id: str) -> SessionModel:
    row = db.get(SessionModel, session_id)
    if not row:
        raise HTTPException(status_code=404, detail="session not found")
    return row


def _loads_json(raw: str) -> dict[str, Any]:
    try:
        return json.loads(raw) if raw else {}
    except json.JSONDecodeError:
        return {}


def build_follow_up_ui(intent: str, turn_index: int) -> FollowUpUI | None:
    if turn_index > 6:
        return None

    if intent == "script_planning":
        if turn_index <= 2:
            return FollowUpUI(
                question="你最希望观众记住什么？",
                subtitle="先锁定叙事焦点，再展开脚本结构。",
                layout="list",
                options=[
                    FollowUpOption(id="f1", label="咖啡店氛围", value="我希望观众记住咖啡店整体氛围。"),
                    FollowUpOption(id="f2", label="某个关键物件", value="我希望观众记住某个关键物件或细节。"),
                    FollowUpOption(id="f3", label="周末松弛感", value="我希望观众记住周末松弛、轻生活的感觉。"),
                    FollowUpOption(id="f4", label="完整逛店过程", value="我希望观众记住完整的逛店过程。"),
                    FollowUpOption(id="f5", label="我还不确定", value="我现在还不确定，请你先给我两个方向。"),
                ],
            )
        return FollowUpUI(
            question="这段你想重点强化哪一块？",
            subtitle="可多轮切换，先定主线再定细节。",
            layout="chips",
            options=[
                FollowUpOption(id="c1", label="文案情绪", value="先强化文案情绪表达。"),
                FollowUpOption(id="c2", label="画面色调", value="先强化画面色调和光线。"),
                FollowUpOption(id="c3", label="镜头节奏", value="先强化镜头节奏与转场。"),
                FollowUpOption(id="c4", label="机位角度", value="先强化机位与景别安排。"),
            ],
        )

    if intent == "style_polish":
        return FollowUpUI(
            question="你希望统一成哪种风格方向？",
            subtitle="先选一个主风格锚点。",
            layout="chips",
            options=[
                FollowUpOption(id="s1", label="梦核", value="把整体风格统一为梦核。"),
                FollowUpOption(id="s2", label="写实电影", value="把整体风格统一为写实电影。"),
                FollowUpOption(id="s3", label="复古胶片", value="把整体风格统一为复古胶片。"),
                FollowUpOption(id="s4", label="明亮生活感", value="把整体风格统一为明亮生活感。"),
            ],
        )

    return FollowUpUI(
        question="你想从哪一步开始？",
        subtitle="按你的偏好选择入口。",
        layout="chips",
        options=[
            FollowUpOption(id="g1", label="先做叙事目标", value="我们先确定叙事目标。"),
            FollowUpOption(id="g2", label="先做素材分析", value="我们先分析已上传素材。"),
            FollowUpOption(id="g3", label="先出脚本骨架", value="我们先出一个脚本骨架。"),
            FollowUpOption(id="g4", label="先看风格参考", value="我们先看风格参考。"),
        ],
    )


def to_session_response(row: SessionModel) -> SessionResponse:
    return SessionResponse(
        id=row.id,
        title=row.title,
        user_profile=_loads_json(row.user_profile_json),
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def to_message_item(row: MessageModel) -> MessageItem:
    return MessageItem(
        id=row.id,
        session_id=row.session_id,
        role=row.role,
        content=row.content,
        intent_label=row.intent_label,
        created_at=row.created_at,
    )


def to_script_response(row: ScriptModel) -> ScriptResponse:
    return ScriptResponse(
        id=row.id,
        session_id=row.session_id,
        title=row.title,
        latest_content=_loads_json(row.latest_content_json),
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


def to_script_version_item(row: ScriptVersionModel) -> ScriptVersionItem:
    return ScriptVersionItem(
        id=row.id,
        script_id=row.script_id,
        version_tag=row.version_tag,
        summary=row.summary,
        content_json=_loads_json(row.content_json),
        created_at=row.created_at,
    )
