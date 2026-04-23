from __future__ import annotations

from typing import Any

import httpx

from ..config import settings


class DashScopeClient:
    def __init__(self) -> None:
        self.api_key = settings.dashscope_api_key
        self.base_url = settings.dashscope_base_url.rstrip("/")

    @property
    def is_live(self) -> bool:
        return bool(self.api_key)

    async def chat(self, model: str, messages: list[dict[str, Any]], temperature: float = 0.2) -> tuple[dict[str, Any], str]:
        if not self.is_live:
            raise RuntimeError("DashScope API key 未配置")

        payload: dict[str, Any] = {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            "stream": False,
        }
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        try:
            async with httpx.AsyncClient(timeout=60) as client:
                resp = await client.post(f"{self.base_url}/chat/completions", headers=headers, json=payload)
                resp.raise_for_status()
                return resp.json(), "live"
        except Exception as exc:
            raise RuntimeError(f"DashScope 调用失败: {exc}") from exc
