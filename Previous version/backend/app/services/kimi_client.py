from __future__ import annotations

from typing import Any

import httpx

from ..config import settings


class KimiClient:
    def __init__(self) -> None:
        self.api_key = settings.kimi_api_key
        self.base_url = settings.kimi_base_url.rstrip("/")
        self.model = settings.kimi_model

    @property
    def is_live(self) -> bool:
        return bool(self.api_key)

    async def generate(self, system_prompt: str, user_message: str) -> tuple[str, str]:
        """
        Returns: (assistant_text, mode)
        mode: live | mock
        """
        if not self.is_live:
            return self._mock_response(user_message), "mock"

        payload: dict[str, Any] = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            "temperature": 0.7,
        }
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }

        try:
            async with httpx.AsyncClient(timeout=40) as client:
                resp = await client.post(f"{self.base_url}/chat/completions", headers=headers, json=payload)
                resp.raise_for_status()
                data = resp.json()
                text = data["choices"][0]["message"]["content"]
                return text, "live"
        except Exception:
            return self._mock_response(user_message), "mock"

    def _mock_response(self, user_message: str) -> str:
        return (
            "（Mock模式）我已收到你的需求。下一步我会先补齐叙事意图，再输出一个可编辑的 Script Plan。\n"
            f"你刚才的输入重点是：{user_message[:120]}"
        )

