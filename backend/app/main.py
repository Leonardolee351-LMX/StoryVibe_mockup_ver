import json
import uuid
import base64
import mimetypes
from datetime import datetime
from typing import Any

from pathlib import Path

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from .config import settings
from .database import Base, engine, get_db
from .models import AssetModel, MessageModel, ScriptModel, ScriptVersionModel, SessionModel
from .schemas import (
    AssetItem,
    AssetInput,
    AssetUpdateRequest,
    AutosaveRequest,
    ChatResponse,
    FollowUpOption,
    FollowUpUI,
    HealthResponse,
    MessageCreateRequest,
    MessageItem,
    ScriptGenerateRequest,
    ScriptResponse,
    ScriptVersionCreateRequest,
    ScriptVersionItem,
    SessionCreateRequest,
    SessionListItem,
    SessionResponse,
    SessionUpdateRequest,
    OmniRouteRequest,
    OmniRouteResponse,
    ImageScriptMVPRequest,
    ImageScriptMVPResponse,
    StoryCandidateItem,
)
from .services.agent_orchestrator import AgentOrchestrator
from .services.dashscope_client import DashScopeClient
from .services.kimi_client import KimiClient
from .services.provider_router import ProviderRouter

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
dashscope = DashScopeClient()
provider_router = ProviderRouter(preferred_provider="kimi")

uploads_dir = Path(__file__).resolve().parents[1] / "uploads"
uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

frontend_dist_dir = Path(__file__).resolve().parents[2] / "app" / "dist"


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


@app.get("/api/v1/sessions", response_model=list[SessionListItem])
def list_sessions(db: Session = Depends(get_db)) -> list[SessionListItem]:
    rows = db.query(SessionModel).order_by(SessionModel.updated_at.desc()).all()
    return [
        SessionListItem(
            id=row.id,
            title=row.title,
            created_at=row.created_at,
            updated_at=row.updated_at,
        )
        for row in rows
    ]


@app.patch("/api/v1/sessions/{session_id}", response_model=SessionResponse)
def rename_session(
    session_id: str, payload: SessionUpdateRequest, db: Session = Depends(get_db)
) -> SessionResponse:
    row = _require_session(db, session_id)
    row.title = payload.title.strip() or row.title
    row.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(row)
    return to_session_response(row)


@app.delete("/api/v1/sessions/{session_id}")
def delete_session(session_id: str, db: Session = Depends(get_db)) -> dict[str, bool]:
    row = _require_session(db, session_id)
    db.delete(row)
    db.commit()
    return {"ok": True}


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


@app.get("/api/v1/sessions/{session_id}/scripts", response_model=list[ScriptResponse])
def list_session_scripts(session_id: str, db: Session = Depends(get_db)) -> list[ScriptResponse]:
    _require_session(db, session_id)
    rows = (
        db.query(ScriptModel)
        .filter(ScriptModel.session_id == session_id)
        .order_by(ScriptModel.updated_at.desc())
        .all()
    )
    return [to_script_response(r) for r in rows]


@app.get("/api/v1/sessions/{session_id}/scripts/latest", response_model=ScriptResponse)
def get_latest_script(session_id: str, db: Session = Depends(get_db)) -> ScriptResponse:
    _require_session(db, session_id)
    row = (
        db.query(ScriptModel)
        .filter(ScriptModel.session_id == session_id)
        .order_by(ScriptModel.updated_at.desc())
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="script not found")
    return to_script_response(row)


@app.post("/api/v1/sessions/{session_id}/chat", response_model=ChatResponse)
async def chat(session_id: str, payload: MessageCreateRequest, db: Session = Depends(get_db)) -> ChatResponse:
    _require_session(db, session_id)
    if not kimi.is_live:
        raise HTTPException(status_code=503, detail="Kimi API 未配置或不可用，无法进行实机对话。")
    intent = agent.detect_intent(payload.message)
    parsed_assets = _parse_assets(payload.assets)
    system_prompt = agent.build_system_prompt(intent, payload.style_preferences, parsed_assets)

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
    state = agent.evaluate_progress(turn_index, has_assets=len(parsed_assets) > 0)

    try:
        assistant_text, mode = await kimi.generate(system_prompt, payload.message)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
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
        follow_up=build_follow_up_ui(intent, turn_index, state.get("ready_for_script", False)),
        state=state,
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


@app.get("/api/v1/scripts/{script_id}", response_model=ScriptResponse)
def get_script(script_id: str, db: Session = Depends(get_db)) -> ScriptResponse:
    row = db.get(ScriptModel, script_id)
    if not row:
        raise HTTPException(status_code=404, detail="script not found")
    return to_script_response(row)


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


@app.post("/api/v1/sessions/{session_id}/script/generate", response_model=ScriptResponse)
async def generate_script(
    session_id: str, payload: ScriptGenerateRequest, db: Session = Depends(get_db)
) -> ScriptResponse:
    _require_session(db, session_id)
    parsed_assets = [a.model_dump() if isinstance(a, AssetInput) else a for a in payload.assets]

    script_json = agent.build_script_plan(
        objective=payload.objective,
        style_preferences=payload.style_preferences,
        assets=parsed_assets,
        constraints=payload.constraints | {"title": payload.title},
    )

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
            latest_content_json=json.dumps(script_json, ensure_ascii=False),
        )
        db.add(script)
        db.commit()
        db.refresh(script)
    else:
        script.title = payload.title
        script.latest_content_json = json.dumps(script_json, ensure_ascii=False)
        script.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(script)

    version_count = (
        db.query(ScriptVersionModel).filter(ScriptVersionModel.script_id == script.id).count()
    )
    version = ScriptVersionModel(
        script_id=script.id,
        version_tag=f"v{version_count + 1}.0",
        summary="通过 /script/generate 自动生成",
        content_json=json.dumps(script_json, ensure_ascii=False),
    )
    db.add(version)
    db.commit()
    db.refresh(version)
    return to_script_response(script)


@app.get("/api/v1/providers/capabilities")
def provider_capabilities() -> dict[str, Any]:
    caps = provider_router.capability_map()
    if dashscope.is_live:
        caps["dashscope"] = {
            "provider": "dashscope",
            "supported": True,
            "requires_provider_api": False,
            "note": "DashScope OpenAI兼容模式已配置。",
        }
        caps["image_understanding"] = {
            "provider": "dashscope",
            "supported": True,
            "requires_provider_api": False,
            "note": "可用 Qwen-VL/Qwen-Omni（图片建议用 data URL 或公网URL）。",
        }
        caps["video_understanding"] = {
            "provider": "dashscope",
            "supported": True,
            "requires_provider_api": False,
            "note": "可用 Qwen-Omni（视频需公网可访问URL）。",
        }
        caps["document_understanding"] = {
            "provider": "dashscope",
            "supported": True,
            "requires_provider_api": False,
            "note": "可用 Qwen-VL：文档转图或知识库解析。",
        }
    return caps


@app.post("/api/v1/omni/route", response_model=OmniRouteResponse)
async def omni_route(payload: OmniRouteRequest) -> OmniRouteResponse:
    text = payload.text.strip()
    assets = [a.model_dump() for a in payload.assets]

    has_image = any(a.get("type") == "image" for a in assets)
    has_video = any(a.get("type") == "video" for a in assets)
    has_text_asset = any(a.get("type") == "text" for a in assets)

    routed_intent = "script_planning"
    if any(k in text for k in ["总结", "解析", "分析", "理解"]):
        routed_intent = "analysis"
    if any(k in text for k in ["脚本", "分镜", "旁白"]):
        routed_intent = "script_planning"

    chosen_models = {
        "router": settings.dashscope_router_model,
        "omni": settings.dashscope_omni_model,
        "vl": settings.dashscope_vl_model,
        "text": kimi.model,
    }

    if not dashscope.is_live:
        raise HTTPException(status_code=503, detail="DashScope API 未配置或不可用，无法执行多模态分析。")

    router_messages = [
        {
            "role": "user",
            "content": f"请判断用户意图并给出路由建议（JSON）：intent=analysis|script_planning; need_image|need_video|need_doc 布尔；一句话解释。\n\n用户输入：{text}",
        }
    ]
    try:
        router_data, _ = await dashscope.chat(settings.dashscope_router_model, router_messages, temperature=0)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    router_text = (
        router_data.get("choices", [{}])[0].get("message", {}).get("content", "")
        if isinstance(router_data, dict)
        else ""
    )

    results: dict[str, Any] = {"router": router_text}

    mm_content: list[dict[str, Any]] = [{"type": "text", "text": text or "请分析并输出结构化结果。"}]
    if has_image:
        mm_content.append(
            {
                "type": "text",
                "text": "（提示）存在图片素材：若没有公网URL，请改用 data:image/... base64 方式或先上传到公网存储。",
            }
        )
    if has_video:
        mm_content.append(
            {
                "type": "text",
                "text": "（提示）存在视频素材：Qwen-Omni 视频理解需要公网可访问URL。",
            }
        )
    if has_text_asset:
        mm_content.append({"type": "text", "text": "（提示）存在文本素材：可直接合并进分析输入。"})

    mm_messages = [{"role": "user", "content": mm_content}]
    mm_model = settings.dashscope_omni_model if (has_image or has_video) else settings.dashscope_vl_model
    try:
        mm_data, _ = await dashscope.chat(mm_model, mm_messages, temperature=0.2)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    mm_text = (
        mm_data.get("choices", [{}])[0].get("message", {}).get("content", "")
        if isinstance(mm_data, dict)
        else ""
    )
    results["analysis"] = mm_text

    return OmniRouteResponse(
        routed_intent=routed_intent,
        chosen_models=chosen_models,
        summary="已完成意图路由（router）并执行一次多模态/视觉模型分析（analysis）。",
        results=results,
    )


@app.post("/api/v1/sessions/{session_id}/script/mvp-image", response_model=ImageScriptMVPResponse)
async def mvp_image_to_script(
    session_id: str, payload: ImageScriptMVPRequest, db: Session = Depends(get_db)
) -> ImageScriptMVPResponse:
    _require_session(db, session_id)
    if not dashscope.is_live:
        raise HTTPException(status_code=503, detail="DashScope API 未配置或不可用，无法执行六图实机分析。")

    image_ids = [x for x in payload.image_asset_ids if x][:6]
    if not image_ids:
        raise HTTPException(status_code=400, detail="请至少上传 1 张图片（最多 6 张）。")

    image_rows = []
    for aid in image_ids:
        row = db.get(AssetModel, aid)
        if not row:
            raise HTTPException(status_code=404, detail=f"图片素材不存在: {aid}")
        if row.asset_type != "image":
            continue
        image_rows.append(row)
    if not image_rows:
        raise HTTPException(status_code=400, detail="所选素材中没有可用图片。")

    intent_text = (payload.user_intent or "").strip() or "请基于这组图片推断用户意图，并发散可执行剧情脚本。"
    constraints = payload.constraints or {}

    content_blocks: list[dict[str, Any]] = [
        {
            "type": "text",
            "text": (
                "你是资深短视频叙事导演。请先分析上传图片，再输出严格 JSON。\n"
                "JSON 字段要求：\n"
                "intent_summary: string;\n"
                "story_candidates: [{title,premise,tone,why_fit}] 最少3个;\n"
                "recommended_story_index: number;\n"
                "script_plan: {project_summary,global_direction,sequences};\n"
                "script_table: [{segment,time_range,visual,purpose,camera_motion,copy_or_voiceover,transition}]。\n"
                f"用户意图补充：{intent_text}\n"
                f"约束：{json.dumps(constraints, ensure_ascii=False)}"
            ),
        }
    ]
    parsed_assets: list[dict[str, Any]] = []
    for row in image_rows:
        data_uri = _asset_to_data_uri(row)
        content_blocks.append({"type": "image_url", "image_url": {"url": data_uri}})
        parsed_assets.append(
            {
                "asset_id": row.id,
                "name": row.name,
                "type": "image",
                "source": "upload",
                "role": row.role or "",
                "purpose": row.purpose or "",
            }
        )

    mm_messages = [{"role": "user", "content": content_blocks}]
    try:
        mm_data, _ = await dashscope.chat(settings.dashscope_omni_model, mm_messages, temperature=0.2)
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    raw_text = (
        mm_data.get("choices", [{}])[0].get("message", {}).get("content", "")
        if isinstance(mm_data, dict)
        else ""
    )
    parsed_json = _extract_json_object(raw_text)

    candidates_data = parsed_json.get("story_candidates", []) if isinstance(parsed_json, dict) else []
    if not isinstance(candidates_data, list) or not candidates_data:
        candidates_data = [
            {
                "title": "情绪片段叙事",
                "premise": "以六图中的情绪线索串联起一个由陌生到共鸣的短叙事。",
                "tone": "电影感 / 轻诗意",
                "why_fit": "适合图像素材驱动并快速落地。",
            }
        ]
    story_candidates = [
        StoryCandidateItem(
            title=str(c.get("title", "")).strip() or "未命名剧情",
            premise=str(c.get("premise", "")).strip(),
            tone=str(c.get("tone", "")).strip(),
            why_fit=str(c.get("why_fit", "")).strip(),
        )
        for c in candidates_data[:5]
    ]
    script_plan["story_candidates"] = [c.model_dump() for c in story_candidates]

    script_plan = parsed_json.get("script_plan") if isinstance(parsed_json, dict) else None
    if not isinstance(script_plan, dict):
        script_plan = agent.build_script_plan(
            objective=intent_text,
            style_preferences={"mode": "脚本规划"},
            assets=parsed_assets,
            constraints={"duration": constraints.get("duration", "15s"), "aspect_ratio": constraints.get("aspect_ratio", "9:16"), "title": constraints.get("title", "MVP 六图脚本")},
        )
    if "sequences" not in script_plan and isinstance(parsed_json, dict):
        table = parsed_json.get("script_table")
        if isinstance(table, list):
            script_plan["sequences"] = table

    script_title = (
        (script_plan.get("project_summary", {}) if isinstance(script_plan.get("project_summary"), dict) else {}).get("title")
        or constraints.get("title")
        or "MVP 六图脚本"
    )
    intent_summary = str(parsed_json.get("intent_summary", "")).strip() if isinstance(parsed_json, dict) else ""
    if not intent_summary:
        intent_summary = "已基于上传图片完成意图推断与剧情发散。"

    script = (
        db.query(ScriptModel)
        .filter(ScriptModel.session_id == session_id)
        .order_by(ScriptModel.updated_at.desc())
        .first()
    )
    if not script:
        script = ScriptModel(
            session_id=session_id,
            title=script_title,
            latest_content_json=json.dumps(script_plan, ensure_ascii=False),
        )
        db.add(script)
        db.commit()
        db.refresh(script)
    else:
        script.title = script_title
        script.latest_content_json = json.dumps(script_plan, ensure_ascii=False)
        script.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(script)

    version_count = db.query(ScriptVersionModel).filter(ScriptVersionModel.script_id == script.id).count()
    version = ScriptVersionModel(
        script_id=script.id,
        version_tag=f"v{version_count + 1}.0",
        summary="通过 /script/mvp-image 六图实机分析生成",
        content_json=json.dumps(script_plan, ensure_ascii=False),
    )
    db.add(version)
    summary_text = "；".join([f"{idx + 1}. {c.title}" for idx, c in enumerate(story_candidates[:3])])
    assistant_msg = MessageModel(
        session_id=session_id,
        role="assistant",
        content=f"### 六图剧情发散完成\n当前理解:\n- {intent_summary}\n可执行动作:\n- 剧情候选：{summary_text}\n- 已生成可编辑 Script 并写入版本历史。",
        intent_label="mvp_image_script",
    )
    db.add(assistant_msg)
    db.commit()

    return ImageScriptMVPResponse(
        session_id=session_id,
        script_id=script.id,
        script_title=script.title,
        intent_summary=intent_summary,
        story_candidates=story_candidates,
        chosen_models={
            "router": settings.dashscope_router_model,
            "omni": settings.dashscope_omni_model,
            "text": kimi.model,
        },
        script_plan=script_plan,
    )


@app.get("/api/v1/community/templates")
def list_community_templates() -> list[dict[str, Any]]:
    return [
        {
            "id": "tpl-1",
            "title": "Misty Pines Morning",
            "creator": "@visual_storyteller",
            "category": "Recent",
            "summary": "雾林清晨，轻柔情绪短片。",
        },
        {
            "id": "tpl-2",
            "title": "Cyberpunk Studio",
            "creator": "@neon_flow",
            "category": "Popular",
            "summary": "霓虹工作室，赛博质感与节奏剪辑。",
        },
        {
            "id": "tpl-3",
            "title": "Liquid Dreams",
            "creator": "@abstract_ai",
            "category": "Dreamy",
            "summary": "抽象液态梦境，视觉概念流。",
        },
        {
            "id": "tpl-4",
            "title": "Golden Canopy",
            "creator": "@nature_lens",
            "category": "Lifestyle",
            "summary": "金色树冠，自然生活方式氛围。",
        },
    ]


@app.post("/api/v1/assets/upload", response_model=list[AssetItem])
async def upload_assets(
    project_id: str = "default",
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
) -> list[AssetItem]:
    created: list[AssetItem] = []
    for f in files:
        content = await f.read()
        ext = Path(f.filename or "file").suffix
        asset_id = str(uuid.uuid4())
        stored_name = f"{asset_id}{ext}"
        stored_path = uploads_dir / stored_name
        stored_path.write_bytes(content)

        mime = f.content_type or ""
        asset_type = "image"
        if mime.startswith("video"):
            asset_type = "video"
        elif mime.startswith("text"):
            asset_type = "text"
        row = AssetModel(
            id=asset_id,
            project_id=project_id,
            name=f.filename or stored_name,
            asset_type=asset_type,
            mime_type=mime,
            storage_path=str(stored_name),
            size_bytes=str(len(content)),
            tags_json="[]",
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        created.append(_to_asset_item(row))
    return created


@app.get("/api/v1/assets", response_model=list[AssetItem])
def list_assets(project_id: str = "default", db: Session = Depends(get_db)) -> list[AssetItem]:
    rows = (
        db.query(AssetModel)
        .filter(AssetModel.project_id == project_id)
        .order_by(AssetModel.updated_at.desc())
        .all()
    )
    return [_to_asset_item(r) for r in rows]


@app.patch("/api/v1/assets/{asset_id}", response_model=AssetItem)
def update_asset(asset_id: str, payload: AssetUpdateRequest, db: Session = Depends(get_db)) -> AssetItem:
    row = db.get(AssetModel, asset_id)
    if not row:
        raise HTTPException(status_code=404, detail="asset not found")
    if payload.role is not None:
        row.role = payload.role
    if payload.purpose is not None:
        row.purpose = payload.purpose
    if payload.tags is not None:
        row.tags_json = json.dumps(payload.tags, ensure_ascii=False)
    row.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(row)
    return _to_asset_item(row)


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


def _extract_json_object(text: str) -> dict[str, Any]:
    if not text:
        return {}
    normalized = text.strip()
    if normalized.startswith("```"):
        normalized = normalized.replace("```json", "").replace("```", "").strip()
    try:
        obj = json.loads(normalized)
        return obj if isinstance(obj, dict) else {}
    except Exception:
        pass
    start = normalized.find("{")
    end = normalized.rfind("}")
    if start >= 0 and end > start:
        try:
            obj = json.loads(normalized[start : end + 1])
            return obj if isinstance(obj, dict) else {}
        except Exception:
            return {}
    return {}


def _asset_to_data_uri(row: AssetModel) -> str:
    raw_path = uploads_dir / (row.storage_path or "")
    if not raw_path.exists():
        raise HTTPException(status_code=404, detail=f"素材文件不存在: {row.name}")
    mime = row.mime_type or mimetypes.guess_type(row.name)[0] or "image/png"
    b64 = base64.b64encode(raw_path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def _to_asset_item(row: AssetModel) -> AssetItem:
    tags = []
    try:
        tags = json.loads(row.tags_json or "[]")
    except Exception:
        tags = []
    return AssetItem(
        id=row.id,
        project_id=row.project_id,
        name=row.name,
        asset_type=row.asset_type,
        mime_type=row.mime_type,
        size_bytes=int(row.size_bytes or "0"),
        role=row.role or "",
        purpose=row.purpose or "",
        tags=tags,
        url=f"/uploads/{row.storage_path}",
        created_at=row.created_at,
        updated_at=row.updated_at,
    )


@app.get("/{full_path:path}")
def spa_fallback(full_path: str) -> FileResponse:
    if full_path.startswith("api/") or full_path.startswith("uploads/"):
        raise HTTPException(status_code=404, detail="not found")
    if not frontend_dist_dir.exists():
        raise HTTPException(status_code=404, detail="frontend not built")
    candidate = frontend_dist_dir / full_path
    if candidate.exists() and candidate.is_file():
        return FileResponse(str(candidate))
    return FileResponse(str(frontend_dist_dir / "index.html"))


def build_follow_up_ui(intent: str, turn_index: int, ready_for_script: bool = False) -> FollowUpUI | None:
    if turn_index > 6:
        return None
    if ready_for_script:
        return FollowUpUI(
            question="信息已基本完整，是否生成脚本草稿？",
            subtitle="你也可以继续补充后再生成。",
            layout="chips",
            options=[
                FollowUpOption(id="r1", label="现在生成脚本", value="请基于当前信息直接生成脚本草稿。"),
                FollowUpOption(id="r2", label="继续补充细节", value="先继续补充镜头和情绪细节。"),
            ],
        )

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


def _parse_assets(raw_assets: list[dict[str, Any]]) -> list[dict[str, Any]]:
    parsed: list[dict[str, Any]] = []
    for asset in raw_assets:
        parsed.append(
            {
                "asset_id": asset.get("asset_id") or asset.get("id") or "",
                "name": asset.get("name") or "unknown_asset",
                "type": asset.get("type") or "image",
                "source": asset.get("source") or "upload",
                "role": asset.get("role") or "",
                "purpose": asset.get("purpose") or "",
            }
        )
    return parsed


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
