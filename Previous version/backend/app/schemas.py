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
