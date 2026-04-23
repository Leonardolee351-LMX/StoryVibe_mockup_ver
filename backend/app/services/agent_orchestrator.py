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
        normalized_assets = [self._normalize_asset(a) for a in assets[:8]]

        extra_context = {
            "intent": intent_label,
            "style_preferences": style_preferences,
            "asset_count": len(assets),
            "assets": normalized_assets,
        }
        return (
            f"{prompt_content}\n\n"
            "【运行时上下文】\n"
            f"{json.dumps(extra_context, ensure_ascii=False, indent=2)}\n"
            "请基于上下文输出中文，优先给出可执行下一步。"
        )

    def build_script_plan(
        self,
        objective: str,
        style_preferences: dict[str, Any],
        assets: list[dict[str, Any]],
        constraints: dict[str, Any],
    ) -> dict[str, Any]:
        normalized_assets = [self._normalize_asset(a) for a in assets]
        tone = style_preferences.get("mode", "标准叙事")
        duration = constraints.get("duration", "15s")
        aspect_ratio = constraints.get("aspect_ratio", "9:16")
        title = constraints.get("title") or "StoryVibe Script Draft"
        objective_text = objective or "基于素材生成一个可执行短视频脚本。"

        lead_assets = [a["name"] for a in normalized_assets[:3]]
        lead_text = "、".join(lead_assets) if lead_assets else "用户输入素材"
        scene_1_purpose = f"建立叙事基调，围绕 {lead_text} 打开故事。"
        scene_2_purpose = "推进冲突或核心信息，明确观众应感知的重点。"
        scene_3_purpose = "收束情绪并给出可执行收尾画面。"

        return {
            "project_summary": {
                "title": title,
                "one_liner": objective_text,
                "narrative_arc": "起 -> 承 -> 合",
                "emotion_target": tone,
                "style_keywords": [tone, "cinematic", "storyvibe"],
            },
            "global_direction": {
                "visual_direction": "基于用户素材与用途说明做镜头组织",
                "rhythm": "中速推进，关键处减速强调",
                "camera_language": "中景建立 + 近景细节 + 运动镜头过渡",
                "atmosphere": "贴合素材主情绪",
                "output_specs": {
                    "duration": duration,
                    "aspect_ratio": aspect_ratio,
                },
            },
            "sequences": [
                {
                    "segment": "S1",
                    "time_range": "0-5s",
                    "visual": "开场建立场景与主体",
                    "purpose": scene_1_purpose,
                    "assets": normalized_assets[:2],
                    "camera_motion": "slow push in",
                    "copy_or_voiceover": "用一句话抛出主题。",
                    "transition": "淡入到下一个动作节点",
                },
                {
                    "segment": "S2",
                    "time_range": "5-11s",
                    "visual": "核心信息或情绪递进",
                    "purpose": scene_2_purpose,
                    "assets": normalized_assets[1:4],
                    "camera_motion": "pan + cut-in details",
                    "copy_or_voiceover": "补充冲突/观点/记忆点。",
                    "transition": "节奏切换并过渡到收束",
                },
                {
                    "segment": "S3",
                    "time_range": "11-15s",
                    "visual": "收束与记忆点落地",
                    "purpose": scene_3_purpose,
                    "assets": normalized_assets[:2],
                    "camera_motion": "hold + slight zoom out",
                    "copy_or_voiceover": "给出结语或行动提示。",
                    "transition": "停顿收尾",
                },
            ],
            "model_generation_notes": {
                "subject_consistency": "主体在三个分段中保持外观与身份一致",
                "style_rules": "优先遵循上传素材的色调与光线",
                "asset_rules": "素材以 role/purpose 为准，不随意替换语义",
                "constraints": constraints,
            },
        }

    def evaluate_progress(self, user_turn_count: int, has_assets: bool) -> dict[str, Any]:
        # Lightweight state machine for follow-up stop conditions
        required_slots = {
            "goal": user_turn_count >= 1,
            "audience_or_platform": user_turn_count >= 2,
            "style_or_emotion": user_turn_count >= 2,
            "duration_or_specs": user_turn_count >= 3,
            "asset_context": has_assets or user_turn_count >= 3,
        }
        filled = sum(1 for v in required_slots.values() if v)
        clarity = min(1.0, 0.35 + user_turn_count * 0.12 + (0.15 if has_assets else 0.0))
        confidence = min(1.0, 0.3 + filled * 0.12)
        ready_for_script = filled >= 4 and user_turn_count >= 3
        return {
            "clarity": round(clarity, 2),
            "confidence": round(confidence, 2),
            "required_slots": required_slots,
            "ready_for_script": ready_for_script,
        }

    def _normalize_asset(self, asset: dict[str, Any]) -> dict[str, Any]:
        return {
            "asset_id": asset.get("asset_id") or asset.get("id") or "",
            "name": asset.get("name") or "unknown_asset",
            "type": asset.get("type") or "image",
            "source": asset.get("source") or "upload",
            "role": asset.get("role") or "",
            "purpose": asset.get("purpose") or "",
        }

    def _read_text_or_default(self, path: Path, fallback: str) -> str:
        try:
            return path.read_text(encoding="utf-8")
        except FileNotFoundError:
            return fallback
