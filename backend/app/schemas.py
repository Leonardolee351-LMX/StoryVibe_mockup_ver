from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str = "ok"
    service: str = "storyvibe-backend"


class SessionCreateRequest(BaseModel):
    title: str = "Untitled Session"
    user_profile: dict[str, Any] = Field(default_factory=dict)


class SessionResponse(BaseModel):
    id: str
    title: str
    user_profile: dict[str, Any]
    created_at: datetime
    updated_at: datetime


class SessionListItem(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime


class SessionUpdateRequest(BaseModel):
    title: str


class MessageCreateRequest(BaseModel):
    message: str
    assets: list[dict[str, Any]] = Field(default_factory=list)
    style_preferences: dict[str, Any] = Field(default_factory=dict)


class MessageItem(BaseModel):
    id: str
    session_id: str
    role: str
    content: str
    intent_label: str
    created_at: datetime


class FollowUpOption(BaseModel):
    id: str
    label: str
    value: str
    selected: bool = False


class FollowUpUI(BaseModel):
    question: str
    subtitle: str = ""
    layout: str = "list"  # list | chips
    options: list[FollowUpOption] = Field(default_factory=list)


class ChatResponse(BaseModel):
    session_id: str
    intent_label: str
    assistant_message: MessageItem
    used_model: str
    mode: str  # live | mock
    follow_up: FollowUpUI | None = None
    state: dict[str, Any] = Field(default_factory=dict)


class AutosaveRequest(BaseModel):
    draft_json: dict[str, Any]
    title: str = "Script Plan"


class ScriptResponse(BaseModel):
    id: str
    session_id: str
    title: str
    latest_content: dict[str, Any]
    created_at: datetime
    updated_at: datetime


class ScriptVersionCreateRequest(BaseModel):
    version_tag: str = "v1.0"
    summary: str = ""
    content_json: dict[str, Any] = Field(default_factory=dict)


class ScriptVersionItem(BaseModel):
    id: str
    script_id: str
    version_tag: str
    summary: str
    content_json: dict[str, Any]
    created_at: datetime


class AssetInput(BaseModel):
    asset_id: str | None = None
    name: str
    type: str = "image"  # image | video | text
    source: str = "upload"
    role: str = ""
    purpose: str = ""


class ScriptGenerateRequest(BaseModel):
    title: str = "Script Plan"
    objective: str = ""
    assets: list[AssetInput] = Field(default_factory=list)
    constraints: dict[str, Any] = Field(default_factory=dict)
    style_preferences: dict[str, Any] = Field(default_factory=dict)


class AssetItem(BaseModel):
    id: str
    project_id: str
    name: str
    asset_type: str
    mime_type: str
    size_bytes: int
    role: str = ""
    purpose: str = ""
    tags: list[str] = Field(default_factory=list)
    url: str = ""
    created_at: datetime
    updated_at: datetime


class AssetUpdateRequest(BaseModel):
    role: str | None = None
    purpose: str | None = None
    tags: list[str] | None = None


class OmniRouteRequest(BaseModel):
    text: str = ""
    assets: list[AssetInput] = Field(default_factory=list)


class OmniRouteResponse(BaseModel):
    routed_intent: str
    chosen_models: dict[str, str]
    summary: str
    results: dict[str, Any] = Field(default_factory=dict)


class StoryCandidateItem(BaseModel):
    title: str
    premise: str = ""
    tone: str = ""
    why_fit: str = ""


class ImageScriptMVPRequest(BaseModel):
    image_asset_ids: list[str] = Field(default_factory=list)
    user_intent: str = ""
    constraints: dict[str, Any] = Field(default_factory=dict)


class ImageScriptMVPResponse(BaseModel):
    session_id: str
    script_id: str
    script_title: str
    intent_summary: str = ""
    story_candidates: list[StoryCandidateItem] = Field(default_factory=list)
    chosen_models: dict[str, str] = Field(default_factory=dict)
    script_plan: dict[str, Any] = Field(default_factory=dict)
