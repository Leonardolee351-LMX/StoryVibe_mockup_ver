from dataclasses import dataclass
from typing import Any


@dataclass
class ProviderCapabilityResult:
    provider: str
    supported: bool
    requires_provider_api: bool
    note: str


class ProviderRouter:
    """Provider capability router for demo/runtime fallback.

    This keeps API switches centralized and explicitly marks unsupported
    capabilities so UI can show "需接入某 API" 提示。
    """

    def __init__(self, preferred_provider: str = "kimi") -> None:
        self.preferred_provider = preferred_provider

    def resolve(self, capability: str) -> ProviderCapabilityResult:
        cap = capability.lower().strip()
        if cap in {"chat_text", "script_planning"}:
            return ProviderCapabilityResult(
                provider="kimi",
                supported=True,
                requires_provider_api=False,
                note="当前由 Kimi 文本能力支撑。",
            )
        if cap in {"image_understanding", "document_understanding", "video_understanding"}:
            return ProviderCapabilityResult(
                provider=self.preferred_provider,
                supported=False,
                requires_provider_api=True,
                note="当前为演示接口位，需接入对应供应商多模态 API。",
            )
        return ProviderCapabilityResult(
            provider=self.preferred_provider,
            supported=False,
            requires_provider_api=True,
            note="未识别能力类型，需补充 provider 映射。",
        )

    def capability_map(self) -> dict[str, Any]:
        return {
            "chat_text": self.resolve("chat_text").__dict__,
            "script_planning": self.resolve("script_planning").__dict__,
            "image_understanding": self.resolve("image_understanding").__dict__,
            "video_understanding": self.resolve("video_understanding").__dict__,
            "document_understanding": self.resolve("document_understanding").__dict__,
        }
