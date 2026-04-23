import json
from pathlib import Path
from typing import Any

from ..config import settings


class AgentOrchestrator:
    """Lightweight 1.0 agent pipeline: intent -> prompt assembly -> response format."""

    def __init__(self, skills_dir: Path | None = None) -> None:
        self.skills_dir = skills_dir or settings.skills_dir

    def detect_intent(self, user_text: str) -> str:
        text = user_text.lower()
        if any(k in text for k in ["脚本", "script", "分镜", "shot"]):
            return "script_planning"
        if any(k in text for k in ["风格", "style", "色调", "镜头"]):
            return "style_polish"
        if any(k in text for k in ["素材", "asset", "参考图", "image"]):
            return "asset_driven"
        return "guided_qa"

    def build_system_prompt(
        self,
        intent_label: str,
        style_preferences: dict[str, Any],
        assets: list[dict[str, Any]],
    ) -> str:
        prompt_map = {
            "guided_qa": "prompt-guided-questions.md",
            "script_planning": "prompt-script-planner.md",
            "style_polish": "prompt-style-polish.md",
            "asset_driven": "prompt-shot-refiner.md",
        }
        prompt_file = self.skills_dir / prompt_map.get(intent_label, "prompt-guided-questions.md")
        prompt_content = self._read_text_or_default(prompt_file, "你是StoryVibe叙事助手。")

        extra_context = {
            "intent": intent_label,
            "style_preferences": style_preferences,
            "asset_count": len(assets),
            "assets": assets[:5],  # keep context compact
        }
        return (
            f"{prompt_content}\n\n"
            "【运行时上下文】\n"
            f"{json.dumps(extra_context, ensure_ascii=False, indent=2)}\n"
            "请基于上下文输出中文，优先给出可执行下一步。"
        )

    def _read_text_or_default(self, path: Path, fallback: str) -> str:
        try:
            return path.read_text(encoding="utf-8")
        except FileNotFoundError:
            return fallback

