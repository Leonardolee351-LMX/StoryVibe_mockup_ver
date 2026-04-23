import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  ChevronDown,
  Search,
  SendHorizontal,
  Sparkles,
  Bot,
  User,
  ImagePlus,
  Wand2,
  Globe,
  ClipboardCheck,
  PenLine,
  FlaskConical,
  MoreHorizontal,
  MessageCircle,
  Paperclip,
  X,
  FolderOpen,
  Film,
  FileText,
  Trash2,
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useNavigate } from 'react-router-dom';

type ChatMode = '思考中' | '脚本规划' | '风格润色' | '代理模式';
type ToolType = '添加照片和文件' | '创建图片' | '深度研究' | '网页搜索' | '代理模式' | '画布' | '编辑' | '测验';

type SessionMeta = {
  id: string;
  title: string;
  updatedAt: string;
};

type AssetItem = {
  id: string;
  asset_id?: string;
  name: string;
  type: 'image' | 'video' | 'text';
  source: 'library' | 'upload';
  size?: string;
  role?: string;
  purpose?: string;
};

type ApiMessage = {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  intent_label: string;
  created_at: string;
};

type FollowUpOption = {
  id: string;
  label: string;
  value: string;
  selected?: boolean;
};

type FollowUpUI = {
  question: string;
  subtitle?: string;
  layout: 'list' | 'chips';
  options: FollowUpOption[];
};

type ChatApiResponse = {
  mode: string;
  intent_label: string;
  assistant_message: ApiMessage;
  follow_up?: FollowUpUI | null;
  state?: Record<string, unknown>;
};

type OmniRouteResponse = {
  routed_intent: string;
  chosen_models: Record<string, string>;
  summary: string;
  results: Record<string, unknown>;
};

type ImageScriptMVPResponse = {
  session_id: string;
  script_id: string;
  script_title: string;
  intent_summary: string;
  story_candidates: Array<{ title: string; premise: string; tone: string; why_fit: string }>;
  chosen_models: Record<string, string>;
  script_plan: Record<string, unknown>;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const ATTACHED_ASSET_KEY = 'storyvibe.generate.attached-assets.v1';

const MODES: ChatMode[] = ['思考中', '脚本规划', '风格润色', '代理模式'];
const GUIDE_STEPS = [
  { id: 'FOCUS', prompt: '先帮我明确这条视频最核心的叙事目标与受众。' },
  { id: 'STORY', prompt: '请给我 3 个可发散的剧情方向，并各自一句话梗概。' },
  { id: 'VISUALS', prompt: '请按剧情方向给我关键镜头、画面风格、运镜建议。' },
  { id: 'EXPRESSION', prompt: '请补齐文案、旁白与节奏转场建议。' },
] as const;
const LIBRARY_ASSETS: AssetItem[] = [
  { id: 'a1', name: 'dream_corridor_ref_01.png', type: 'image', source: 'library' },
  { id: 'a2', name: 'moody_light_palette.jpg', type: 'image', source: 'library' },
  { id: 'a3', name: 'slow_pan_reference.mp4', type: 'video', source: 'library' },
  { id: 'a4', name: 'voice_over_notes.txt', type: 'text', source: 'library' },
  { id: 'a5', name: 'nostalgia_style_board.png', type: 'image', source: 'library' },
  { id: 'a6', name: 'city_rain_footage.mp4', type: 'video', source: 'library' },
];

async function apiProviderCapabilities() {
  const res = await fetch(`${API_BASE}/api/v1/providers/capabilities`);
  if (!res.ok) throw new Error('capabilities failed');
  return res.json() as Promise<Record<string, { provider: string; supported: boolean; requires_provider_api: boolean; note: string }>>;
}

async function apiAutosave(sessionId: string, title: string, draftJson: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/api/v1/sessions/${sessionId}/autosave`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, draft_json: draftJson }),
  });
  if (!res.ok) throw new Error('autosave failed');
  return res.json();
}

async function apiListAssets(projectId: string) {
  const res = await fetch(`${API_BASE}/api/v1/assets?project_id=${encodeURIComponent(projectId)}`);
  if (!res.ok) throw new Error('list assets failed');
  return res.json() as Promise<Array<{ id: string; name: string; asset_type: string; url: string; role: string; purpose: string }>>;
}

async function apiUploadAssets(projectId: string, files: File[]) {
  const form = new FormData();
  for (const f of files) form.append('files', f);
  const res = await fetch(`${API_BASE}/api/v1/assets/upload?project_id=${encodeURIComponent(projectId)}`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error('upload assets failed');
  return res.json() as Promise<Array<{ id: string; name: string; asset_type: string; role: string; purpose: string }>>;
}

function formatTime(ts: string): string {
  const d = new Date(ts);
  const hh = `${d.getHours()}`.padStart(2, '0');
  const mm = `${d.getMinutes()}`.padStart(2, '0');
  return `${hh}:${mm}`;
}

async function apiCreateSession(title: string) {
  const res = await fetch(`${API_BASE}/api/v1/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error('create session failed');
  return res.json() as Promise<{ id: string; title: string; updated_at: string }>;
}

async function apiListSessions() {
  const res = await fetch(`${API_BASE}/api/v1/sessions`);
  if (!res.ok) throw new Error('list sessions failed');
  return res.json() as Promise<Array<{ id: string; title: string; created_at: string; updated_at: string }>>;
}

async function apiDeleteSession(sessionId: string) {
  const res = await fetch(`${API_BASE}/api/v1/sessions/${sessionId}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('delete session failed');
}

async function apiListMessages(sessionId: string) {
  const res = await fetch(`${API_BASE}/api/v1/sessions/${sessionId}/messages`);
  if (!res.ok) throw new Error('load messages failed');
  return res.json() as Promise<ApiMessage[]>;
}

async function apiChat(sessionId: string, message: string, mode: ChatMode, assets: AssetItem[]) {
  const res = await fetch(`${API_BASE}/api/v1/sessions/${sessionId}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      assets: assets.map((a) => ({
        asset_id: a.asset_id || a.id,
        name: a.name,
        type: a.type,
        source: a.source,
        role: a.role || '',
        purpose: a.purpose || '',
      })),
      style_preferences: { mode },
    }),
  });
  if (!res.ok) throw new Error('chat failed');
  return res.json() as Promise<ChatApiResponse>;
}

async function apiGenerateScript(sessionId: string, objective: string, assets: AssetItem[], mode: ChatMode) {
  const res = await fetch(`${API_BASE}/api/v1/sessions/${sessionId}/script/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: `Script ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`,
      objective,
      assets: assets.map((a) => ({
        asset_id: a.asset_id || a.id,
        name: a.name,
        type: a.type,
        source: a.source,
        role: a.role || '',
        purpose: a.purpose || '',
      })),
      style_preferences: { mode },
      constraints: { duration: '15s', aspect_ratio: '9:16' },
    }),
  });
  if (!res.ok) throw new Error('generate script failed');
  return res.json() as Promise<{ id: string; title: string; latest_content: Record<string, unknown> }>;
}

async function apiOmniRoute(text: string, assets: AssetItem[]) {
  const res = await fetch(`${API_BASE}/api/v1/omni/route`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      assets: assets.map((a) => ({
        asset_id: a.asset_id || a.id,
        name: a.name,
        type: a.type,
        source: a.source,
        role: a.role || '',
        purpose: a.purpose || '',
      })),
    }),
  });
  if (!res.ok) throw new Error('omni route failed');
  return res.json() as Promise<OmniRouteResponse>;
}

async function apiMvpImageScript(sessionId: string, imageAssetIds: string[], userIntent: string, constraints?: Record<string, unknown>) {
  const res = await fetch(`${API_BASE}/api/v1/sessions/${sessionId}/script/mvp-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_asset_ids: imageAssetIds,
      user_intent: userIntent,
      constraints: constraints || { duration: '15s', aspect_ratio: '9:16' },
    }),
  });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    throw new Error(detail?.detail || 'mvp image script failed');
  }
  return res.json() as Promise<ImageScriptMVPResponse>;
}

function modeToHint(mode: ChatMode): string {
  if (mode === '脚本规划') return '我会优先输出结构化 Script Plan。';
  if (mode === '风格润色') return '我会优先统一风格与镜头语气。';
  if (mode === '代理模式') return '我会主动拆分任务并给可执行步骤。';
  return '我会先理解意图，再给下一步问题。';
}

function mapFileTypeToAssetType(fileType: string): AssetItem['type'] {
  if (fileType.startsWith('video')) return 'video';
  if (fileType.startsWith('text')) return 'text';
  return 'image';
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${part}-${idx}`} className="font-semibold text-[#111111]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={`${part}-${idx}`}>{part}</span>;
  });
}

function renderAssistantRichContent(content: string): React.ReactNode {
  const structureKeys = ['当前理解', '仍缺信息', '下一问', '可执行动作'];
  const hasStructure = structureKeys.some((k) => content.includes(k));
  if (hasStructure) {
    const lines = content.split('\n').map((l) => l.trim()).filter(Boolean);
    const buckets: Record<string, string[]> = { 当前理解: [], 仍缺信息: [], 下一问: [], 可执行动作: [] };
    let current: string | null = null;
    for (const line of lines) {
      const normalized = line.replace(/^[-*]\s*/, '');
      const matched = structureKeys.find((k) => normalized.startsWith(k));
      if (matched) {
        current = matched;
        const left = normalized.slice(matched.length).replace(/^[:：]\s*/, '');
        if (left) buckets[matched].push(left);
        continue;
      }
      if (current) buckets[current].push(normalized);
    }
    const cards = structureKeys.filter((k) => buckets[k].length > 0);
    if (cards.length) {
      return (
        <div className="grid gap-2">
          {cards.map((k) => (
            <div key={k} className="rounded-xl border border-[#E8E8E8] bg-[#FCFCFC] p-2.5">
              <div className="text-[12px] font-semibold text-[#2A2A2A] mb-1">{k}</div>
              <div className="space-y-1">
                {buckets[k].map((line, i) => (
                  <p key={`${k}-${line}-${i}`} className="text-[12px] text-[#454545] leading-relaxed">
                    {renderInlineMarkdown(line)}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }
  }

  const blocks = content.split('\n\n').map((s) => s.trim()).filter(Boolean);
  return (
    <div className="space-y-2.5">
      {blocks.map((block, idx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const code = block.replace(/^```[\w-]*\n?/, '').replace(/```$/, '');
          return (
            <pre key={`code-${idx}`} className="rounded-xl bg-[#0f1115] text-[#EAEAEA] text-[12px] p-3 overflow-x-auto">
              <code>{code}</code>
            </pre>
          );
        }

        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        const isList = lines.every((l) => /^(-|\d+\.)\s+/.test(l));
        if (isList) {
          return (
            <ul key={`list-${idx}`} className="space-y-1.5">
              {lines.map((line, i) => (
                <li key={`${line}-${i}`} className="text-[13px] leading-relaxed text-[#2B2B2B] flex gap-2">
                  <span className="text-[#888]">•</span>
                  <span>{renderInlineMarkdown(line.replace(/^(-|\d+\.)\s+/, ''))}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (/^#{1,3}\s+/.test(block)) {
          const title = block.replace(/^#{1,3}\s+/, '');
          return (
            <h4 key={`h-${idx}`} className="text-[14px] font-semibold text-[#151515]">
              {renderInlineMarkdown(title)}
            </h4>
          );
        }

        return (
          <p key={`p-${idx}`} className="text-[13px] leading-relaxed text-[#2B2B2B] whitespace-pre-wrap">
            {renderInlineMarkdown(block)}
          </p>
        );
      })}
    </div>
  );
}

export default function GeneratePage() {
  const navigate = useNavigate();
  const { pendingChat, clearPendingChat } = useAppStore();
  const [sessions, setSessions] = useState<SessionMeta[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [activeMode, setActiveMode] = useState<ChatMode>('思考中');
  const [activeGuideStep, setActiveGuideStep] = useState<(typeof GUIDE_STEPS)[number]['id']>('FOCUS');
  const [search, setSearch] = useState('');

  const [showToolMenu, setShowToolMenu] = useState(false);
  const [showToolMore, setShowToolMore] = useState(false);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [isDropActive, setIsDropActive] = useState(false);
  const [attachedAssets, setAttachedAssets] = useState<AssetItem[]>([]);
  const [followUpsByMessageId, setFollowUpsByMessageId] = useState<Record<string, FollowUpUI>>({});
  const [scriptCard, setScriptCard] = useState<{ id: string; title: string; summary: string } | null>(null);
  const [bootReady, setBootReady] = useState(false);
  const [isOmniAnalyzing, setIsOmniAnalyzing] = useState(false);
  const [isMvpGenerating, setIsMvpGenerating] = useState(false);
  const [capabilities, setCapabilities] = useState<Record<string, { provider: string; supported: boolean; requires_provider_api: boolean; note: string }> | null>(null);
  const [libraryAssets, setLibraryAssets] = useState<AssetItem[]>(LIBRARY_ASSETS);
  const consumedPendingIdRef = useRef<string>('');
  const initializedRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const localUploadFileRef = useRef<Record<string, File>>({});
  const autosaveTimerRef = useRef<number | null>(null);
  const lastAutosaveKeyRef = useRef<string>('');

  async function refreshSessions(preferSessionId?: string) {
    const list = await apiListSessions();
    const mapped = list.map((s) => ({ id: s.id, title: s.title, updatedAt: s.updated_at }));
    setSessions(mapped);
    if (!mapped.length) {
      setActiveSessionId('');
      return { sessions: mapped, activeId: '' };
    }
    const nextActiveId =
      (preferSessionId && mapped.some((s) => s.id === preferSessionId) && preferSessionId) ||
      (activeSessionId && mapped.some((s) => s.id === activeSessionId) && activeSessionId) ||
      mapped[0].id;
    setActiveSessionId(nextActiveId);
    return { sessions: mapped, activeId: nextActiveId };
  }

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    void (async () => {
      try {
        const { sessions: initialSessions, activeId } = await refreshSessions();
        if (!initialSessions.length || !activeId) {
          const title = `新对话 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
          const created = await apiCreateSession(title);
          await refreshSessions(created.id);
        }
      } catch {
        const title = `新对话 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
        const created = await apiCreateSession(title);
        setSessions([{ id: created.id, title: created.title, updatedAt: created.updated_at }]);
        setActiveSessionId(created.id);
      } finally {
        setBootReady(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const caps = await apiProviderCapabilities();
        setCapabilities(caps);
      } catch {
        setCapabilities(null);
      }
      try {
        const assets = await apiListAssets('default');
        const mapped: AssetItem[] = assets.map((a) => ({
          id: a.id,
          asset_id: a.id,
          name: a.name,
          type: (a.asset_type as AssetItem['type']) || 'image',
          source: 'upload',
          role: a.role || '',
          purpose: a.purpose || '',
        }));
        setLibraryAssets(mapped.length ? mapped : LIBRARY_ASSETS);
      } catch {
        setLibraryAssets(LIBRARY_ASSETS);
      }
    })();
  }, []);

  useEffect(() => {
    const raw = localStorage.getItem(ATTACHED_ASSET_KEY);
    if (!raw) return;
    try {
      setAttachedAssets(JSON.parse(raw) as AssetItem[]);
    } catch {
      setAttachedAssets([]);
    }
  }, []);

  useEffect(() => {
    if (!activeSessionId) return;
    void loadMessages(activeSessionId);
  }, [activeSessionId]);

  useEffect(() => {
    if (!bootReady || !activeSessionId) return;
    const draft = {
      type: 'generate_draft',
      active_mode: activeMode,
      attached_assets: attachedAssets,
      messages: messages.slice(-40),
      script_card: scriptCard,
      updated_at: new Date().toISOString(),
    } as Record<string, unknown>;
    const key = JSON.stringify({
      s: activeSessionId,
      m: activeMode,
      a: attachedAssets.map((x) => x.id),
      last: messages[messages.length - 1]?.id || '',
      sc: scriptCard?.id || '',
    });
    if (key === lastAutosaveKeyRef.current) return;
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = window.setTimeout(() => {
      lastAutosaveKeyRef.current = key;
      void apiAutosave(activeSessionId, 'Generate Draft', draft).catch(() => {});
    }, 900);
  }, [bootReady, activeSessionId, activeMode, attachedAssets, messages, scriptCard]);

  useEffect(() => {
    if (!pendingChat || !activeSessionId) return;
    if (consumedPendingIdRef.current === pendingChat.id) return;
    consumedPendingIdRef.current = pendingChat.id;
    setAttachedAssets(
      pendingChat.assets.map((a) => ({
        id: a.id,
        name: a.name,
        type: a.type,
        source: a.source,
        size: a.size,
      }))
    );
    const incomingAssets = pendingChat.assets.map((a) => ({
      id: a.id,
      asset_id: a.asset_id || a.id,
      name: a.name,
      type: a.type,
      source: a.source,
      size: a.size,
      role: a.role || '',
      purpose: a.purpose || '',
    }));
    const mergedInput = pendingChat.previewSummary?.trim()
      ? `[首页预览摘要]\n${pendingChat.previewSummary}\n\n[用户任务]\n${pendingChat.text}`
      : pendingChat.text;
    if (pendingChat.quickMode === 'direct') {
      setActiveMode('脚本规划');
    } else if (pendingChat.quickMode === 'split') {
      setActiveMode('代理模式');
    } else if (pendingChat.quickMode === 'guided') {
      setActiveMode('思考中');
    }
    void sendMessage(mergedInput, incomingAssets);
    clearPendingChat();
  }, [pendingChat, activeSessionId, clearPendingChat]);

  useEffect(() => {
    localStorage.setItem(ATTACHED_ASSET_KEY, JSON.stringify(attachedAssets));
  }, [attachedAssets]);

  const filteredSessions = useMemo(() => {
    if (!search.trim()) return sessions;
    const q = search.toLowerCase();
    return sessions.filter((s) => s.title.toLowerCase().includes(q));
  }, [sessions, search]);

  async function handleCreateSession() {
    const title = `新对话 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
    const created = await apiCreateSession(title);
    await refreshSessions(created.id);
    setMessages([]);
  }

  async function handleDeleteSession(sessionId: string) {
    try {
      await apiDeleteSession(sessionId);
      const { sessions: nextSessions } = await refreshSessions();
      if (!nextSessions.length) await handleCreateSession();
    } catch {
      // keep UI stable on failure
    }
  }

  async function loadMessages(sessionId: string) {
    const list = await apiListMessages(sessionId);
    setMessages(list);
  }

  async function sendMessage(text: string, overrideAssets?: AssetItem[]) {
    if (!text || !activeSessionId || isSending) return;
    setIsSending(true);
    const assetsForSend = overrideAssets ?? attachedAssets;

    const optimisticUser: ApiMessage = {
      id: `tmp-user-${Date.now()}`,
      session_id: activeSessionId,
      role: 'user',
      content: text,
      intent_label: 'pending',
      created_at: new Date().toISOString(),
    };
    const optimisticThinking: ApiMessage = {
      id: `tmp-ai-${Date.now()}`,
      session_id: activeSessionId,
      role: 'assistant',
      content: '正在思考中...',
      intent_label: 'pending',
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, optimisticUser, optimisticThinking]);

    try {
      const chatRes = await apiChat(activeSessionId, text, activeMode, assetsForSend);
      const updated = await apiListMessages(activeSessionId);
      setMessages(updated);
      if (chatRes.follow_up && chatRes.assistant_message?.id) {
        setFollowUpsByMessageId((prev) => ({
          ...prev,
          [chatRes.assistant_message.id]: chatRes.follow_up as FollowUpUI,
        }));
      }
      await refreshSessions(activeSessionId);
      setAttachedAssets([]);
    } catch {
      setMessages((prev) => [
        ...prev.filter((m) => !m.id.startsWith('tmp-ai-')),
        {
          id: `tmp-error-${Date.now()}`,
          session_id: activeSessionId,
          role: 'assistant',
          content: '请求失败，请确认后端是否运行在 http://127.0.0.1:8000 。',
          intent_label: 'error',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  async function handleGenerateScriptDraft() {
    if (!activeSessionId || isSending) return;
    const objective = messages
      .filter((m) => m.role === 'user')
      .slice(-2)
      .map((m) => m.content)
      .join('\n')
      .slice(0, 600);
    setIsSending(true);
    try {
      const draft = await apiGenerateScript(activeSessionId, objective || '请生成可执行脚本', attachedAssets, activeMode);
      const summary = (draft.latest_content?.project_summary as { one_liner?: string } | undefined)?.one_liner || '已生成结构化脚本草稿。';
      setScriptCard({ id: draft.id, title: draft.title || 'Script Draft', summary });
      localStorage.setItem('storyvibe.lastScriptId', draft.id);
      setMessages((prev) => [
        ...prev,
        {
          id: `tmp-script-${Date.now()}`,
          session_id: activeSessionId,
          role: 'assistant',
          content: `### Script Draft Ready\n- 标题：**${draft.title || 'Script Draft'}**\n- 已自动写入版本历史\n- 你可以继续在 Script 页编辑`,
          intent_label: 'script_generated',
          created_at: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `tmp-script-error-${Date.now()}`,
          session_id: activeSessionId,
          role: 'assistant',
          content: '脚本生成失败：请确认后端接口 `/script/generate` 已启动。',
          intent_label: 'error',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  async function handleOmniAnalyze() {
    if (!activeSessionId || isSending || isOmniAnalyzing) return;
    const text = input.trim() || messages.filter((m) => m.role === 'user').slice(-1)[0]?.content || '请对当前多模态素材做结构化分析。';
    const assetSummary = attachedAssets.length
      ? attachedAssets.map((a) => `- ${a.name} (${a.type})`).join('\n')
      : '- 无素材';
    setIsOmniAnalyzing(true);
    try {
      const result = await apiOmniRoute(text, attachedAssets);
      const routerText = typeof result.results?.router === 'string' ? result.results.router : '';
      const analysisText = typeof result.results?.analysis === 'string' ? result.results.analysis : '';
      const modelLine = Object.entries(result.chosen_models || {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(' / ');
      const content =
        `### 多模态分析完成\n` +
        `当前理解:\n` +
        `- 路由意图：**${result.routed_intent || 'analysis'}**\n` +
        `- 使用模型：${modelLine || '未返回'}\n` +
        `- 输入素材：\n${assetSummary}\n\n` +
        `可执行动作:\n` +
        `- ${result.summary || '已完成路由与分析'}\n` +
        `- 建议下一步：将分析结果继续展开为脚本草稿。\n\n` +
        `${routerText ? `### Router\n${routerText}\n\n` : ''}` +
        `${analysisText ? `### Analysis\n${analysisText}` : '### Analysis\n暂无分析文本返回。'}`;
      setMessages((prev) => [
        ...prev,
        {
          id: `tmp-omni-${Date.now()}`,
          session_id: activeSessionId,
          role: 'assistant',
          content,
          intent_label: 'omni_analysis',
          created_at: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `tmp-omni-error-${Date.now()}`,
          session_id: activeSessionId,
          role: 'assistant',
          content: '多模态分析失败：请确认 `/api/v1/omni/route` 可用，并检查 DashScope/Kimi 配置。',
          intent_label: 'error',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsOmniAnalyzing(false);
    }
  }

  async function handleSend() {
    const text = input.trim();
    if (!text) return;
    setInput('');
    await sendMessage(text);
  }

  function chooseTool(tool: ToolType) {
    setShowToolMenu(false);
    setShowToolMore(false);
    if (tool === '添加照片和文件') {
      fileInputRef.current?.click();
      return;
    }
    setInput((v) => `${v}${v ? '\n' : ''}[工具] ${tool}：`);
  }

  function addAsset(asset: AssetItem) {
    setAttachedAssets((prev) => {
      if (prev.some((a) => a.id === asset.id && a.source === asset.source)) return prev;
      return [...prev, asset];
    });
  }

  function removeAsset(assetId: string) {
    setAttachedAssets((prev) => prev.filter((a) => a.id !== assetId));
  }

  function handleFilePick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files?.length) return;
    const next = Array.from(files).map((f) => {
      const localId = `upload-${f.name}-${f.lastModified}-${Math.random().toString(36).slice(2, 7)}`;
      localUploadFileRef.current[localId] = f;
      return {
        id: localId,
        name: f.name,
        type: mapFileTypeToAssetType(f.type),
        source: 'upload' as const,
        size: `${Math.max(1, Math.round(f.size / 1024))}KB`,
      };
    });
    setAttachedAssets((prev) => [...prev, ...next]);
    e.target.value = '';
  }

  function handleDropOnComposer(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDropActive(false);
    const transferAsset = e.dataTransfer.getData('application/x-storyvibe-asset');
    if (transferAsset) {
      try {
        addAsset(JSON.parse(transferAsset) as AssetItem);
      } catch {
        // no-op
      }
    }
    if (e.dataTransfer.files?.length) {
      const dropped = Array.from(e.dataTransfer.files).map((f) => {
        const localId = `upload-${f.name}-${f.lastModified}-${Math.random().toString(36).slice(2, 7)}`;
        localUploadFileRef.current[localId] = f;
        return {
          id: localId,
          name: f.name,
          type: mapFileTypeToAssetType(f.type),
          source: 'upload' as const,
          size: `${Math.max(1, Math.round(f.size / 1024))}KB`,
        };
      });
      setAttachedAssets((prev) => [...prev, ...dropped]);
    }
  }

  function iconForAssetType(type: AssetItem['type']) {
    if (type === 'video') return Film;
    if (type === 'text') return FileText;
    return ImagePlus;
  }

  async function handleChooseFollowUpOption(messageId: string, option: FollowUpOption) {
    setFollowUpsByMessageId((prev) => {
      const current = prev[messageId];
      if (!current) return prev;
      return {
        ...prev,
        [messageId]: {
          ...current,
          options: current.options.map((op) => ({ ...op, selected: op.id === option.id })),
        },
      };
    });
    await sendMessage(option.value);
  }

  function applyGuideStep(stepId: (typeof GUIDE_STEPS)[number]['id']) {
    setActiveGuideStep(stepId);
    const step = GUIDE_STEPS.find((x) => x.id === stepId);
    if (!step) return;
    setInput((v) => (v.trim() ? `${v}\n${step.prompt}` : step.prompt));
  }

  async function ensureUploadedAssets() {
    const localUploadAssets = attachedAssets.filter((a) => a.source === 'upload' && !a.asset_id);
    if (!localUploadAssets.length) return attachedAssets;
    const files: File[] = [];
    for (const asset of localUploadAssets) {
      const file = localUploadFileRef.current[asset.id];
      if (file) files.push(file);
    }
    if (!files.length) return attachedAssets;
    const uploaded = await apiUploadAssets('default', files);
    const uploadByName = new Map(uploaded.map((u) => [u.name, u]));
    const nextAssets = attachedAssets.map((asset) => {
      if (asset.source !== 'upload' || asset.asset_id) return asset;
      const mapped = uploadByName.get(asset.name);
      if (!mapped) return asset;
      return {
        ...asset,
        id: mapped.id,
        asset_id: mapped.id,
        role: asset.role || mapped.role || '',
        purpose: asset.purpose || mapped.purpose || '',
      };
    });
    setAttachedAssets(nextAssets);
    return nextAssets;
  }

  async function handleMvpImageToScript() {
    if (!activeSessionId || isMvpGenerating || isSending) return;
    setIsMvpGenerating(true);
    try {
      const readyAssets = await ensureUploadedAssets();
      const imageAssets = readyAssets.filter((a) => a.type === 'image' && (a.asset_id || a.id));
      const selected = imageAssets.slice(0, 6);
      if (!selected.length) {
        setMessages((prev) => [
          ...prev,
          {
            id: `tmp-mvp-image-error-${Date.now()}`,
            session_id: activeSessionId,
            role: 'assistant',
            content: '请先上传 1-6 张图片，再点击“六图直出脚本”。',
            intent_label: 'error',
            created_at: new Date().toISOString(),
          },
        ]);
        return;
      }
      const intentText =
        input.trim() ||
        messages
          .filter((m) => m.role === 'user')
          .slice(-1)[0]
          ?.content ||
        '请基于这6张图推断我的创作意图并生成剧情脚本。';
      const result = await apiMvpImageScript(
        activeSessionId,
        selected.map((a) => a.asset_id || a.id),
        intentText,
        { duration: '15s', aspect_ratio: '9:16', title: `MVP 六图脚本 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}` }
      );
      const candidateLines = result.story_candidates.slice(0, 3).map((c, idx) => `${idx + 1}. **${c.title}**：${c.premise || c.why_fit || '可执行剧情方向'}`);
      setMessages((prev) => [
        ...prev,
        {
          id: `tmp-mvp-image-${Date.now()}`,
          session_id: activeSessionId,
          role: 'assistant',
          content:
            `### 六图剧情发散完成\n` +
            `当前理解:\n- ${result.intent_summary || '已完成意图推断'}\n` +
            `可执行动作:\n- 已生成脚本并写入版本历史\n- 下面是优先剧情候选：\n${candidateLines.join('\n')}`,
          intent_label: 'mvp_image_script',
          created_at: new Date().toISOString(),
        },
      ]);
      setScriptCard({
        id: result.script_id,
        title: result.script_title || 'MVP 六图脚本',
        summary: result.intent_summary || '已完成图片意图分析并生成全周期脚本。',
      });
      localStorage.setItem('storyvibe.lastScriptId', result.script_id);
      navigate(`/script/${result.script_id}`);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `tmp-mvp-image-fail-${Date.now()}`,
          session_id: activeSessionId,
          role: 'assistant',
          content: `六图直出失败：${err instanceof Error ? err.message : '请检查后端与多模态配置。'}`,
          intent_label: 'error',
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsMvpGenerating(false);
    }
  }

  return (
    <div className="pb-12 bg-white notranslate" translate="no">
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-4">
        <h2 className="text-[18px] font-bold text-[#111111] tracking-wide">GENERATE</h2>
        <span className="text-[#D4D4D4]">|</span>
        <span className="text-[13px] text-[#666666]">Agent Workspace（视频/文档深解析需接入对应多模态 API）</span>
        </div>
        {capabilities && (
          <div className="hidden md:flex items-center gap-2 text-[11px] text-[#777]">
            <span className={`px-2 py-1 rounded-full border ${capabilities.image_understanding?.supported ? 'bg-white border-[#DADADA]' : 'bg-[#F8F8F8] border-[#E9E9E9]'}`}>
              图像 {capabilities.image_understanding?.supported ? '已接通' : '需接入'}
            </span>
            <span className={`px-2 py-1 rounded-full border ${capabilities.video_understanding?.supported ? 'bg-white border-[#DADADA]' : 'bg-[#F8F8F8] border-[#E9E9E9]'}`}>
              视频 {capabilities.video_understanding?.supported ? '已接通' : '需接入'}
            </span>
            <span className={`px-2 py-1 rounded-full border ${capabilities.document_understanding?.supported ? 'bg-white border-[#DADADA]' : 'bg-[#F8F8F8] border-[#E9E9E9]'}`}>
              文档 {capabilities.document_understanding?.supported ? '已接通' : '需接入'}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-[250px_1fr_320px] gap-5 min-h-[calc(100vh-160px)]">
        <aside className="bg-[#F8F8F8] text-[#111111] rounded-2xl p-3 flex flex-col border border-[#ECECEC]">
          <button
            onClick={() => void handleCreateSession()}
            className="w-full mb-3 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-black text-white hover:bg-[#242424] transition-colors text-[13px]"
          >
            <Plus size={14} /> 新聊天
          </button>
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8D8D8D]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索聊天"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-[#E6E6E6] text-[12px] placeholder:text-[#A7A7A7] outline-none focus:border-[#C9C9C9]"
            />
          </div>
          <div className="text-[11px] text-[#888888] uppercase tracking-wider px-2 mb-2">对话记录</div>
          <div className="overflow-y-auto space-y-1 pr-1">
            {filteredSessions.map((s) => (
              <div
                key={s.id}
                className={`w-full px-3 py-2.5 rounded-xl min-h-[74px] ${
                  s.id === activeSessionId ? 'bg-white border border-[#E4E4E4]' : 'hover:bg-white/70'
                }`}
              >
                <button onClick={() => setActiveSessionId(s.id)} className="w-full text-left">
                  <div className="text-[12px] font-medium truncate">{s.title}</div>
                  <div className="text-[10px] text-[#A3A3A3] mt-0.5">{formatTime(s.updatedAt)}</div>
                </button>
                <div className="mt-1 flex justify-end">
                  <button
                    aria-label="删除会话"
                    title="删除会话"
                    className="w-6 h-6 rounded-md border border-[#E8E8E8] text-[#999] hover:text-[#333] hover:bg-[#F7F7F7] flex items-center justify-center"
                    onClick={() => void handleDeleteSession(s.id)}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <section className="bg-[#FAFAFA] text-[#1A1A1A] rounded-2xl border border-[#EBEBEB] flex flex-col">
          <div className="px-6 pt-4 pb-2 border-b border-[#EFEFEF]">
            <div className="text-[11px] uppercase tracking-wide text-[#8A8A8A] mb-2">Guided Flow</div>
            <div className="flex flex-wrap gap-2">
              {GUIDE_STEPS.map((step) => (
                <button
                  key={step.id}
                  onClick={() => applyGuideStep(step.id)}
                  className={`px-3 py-1.5 rounded-full text-[12px] border transition-colors ${
                    activeGuideStep === step.id
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-[#555] border-[#DADADA] hover:border-[#BFBFBF]'
                  }`}
                >
                  {step.id}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {messages.length === 0 && (
              <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center">
                <h1 className="text-[52px] font-semibold tracking-tight mb-3 text-[#222222]">你在忙什么？</h1>
                <p className="text-[#8E8E8E] text-[14px]">{modeToHint(activeMode)}</p>
              </div>
            )}
            {scriptCard && (
              <div className="rounded-2xl border border-[#E7E7E7] bg-white p-4">
                <div className="text-[11px] uppercase tracking-wide text-[#8A8A8A]">Script Draft</div>
                <div className="text-[14px] font-semibold text-[#1B1B1B] mt-1">{scriptCard.title}</div>
                <div className="text-[13px] text-[#404040] mt-1">{scriptCard.summary}</div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => navigate(`/script/${scriptCard.id}`)}
                    className="px-4 py-2 bg-black text-white text-[12px] font-medium rounded-full hover:bg-[#333]"
                  >
                    打开 Script 工作台
                  </button>
                  <button
                    onClick={() => setScriptCard(null)}
                    className="px-4 py-2 border border-[#E5E5E5] text-[12px] text-[#666] rounded-full hover:bg-[#F5F5F5]"
                  >
                    关闭
                  </button>
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-3 ${
                    m.role === 'user'
                      ? 'bg-black text-white'
                      : m.intent_label === 'error'
                        ? 'bg-[#3A1C1C] border border-[#6B2626] text-[#FFD7D7]'
                        : 'bg-white border border-[#E9E9E9] text-[#232323]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-[11px] mb-1.5 opacity-80">
                    {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                    <span>{m.role === 'user' ? '你' : 'StoryVibe Agent'}</span>
                    <span>·</span>
                    <span>{formatTime(m.created_at)}</span>
                  </div>
                  {m.role === 'assistant' ? (
                    renderAssistantRichContent(m.content)
                  ) : (
                    <p className="text-[14px] leading-relaxed whitespace-pre-wrap">{m.content}</p>
                  )}
                  {m.role === 'assistant' && followUpsByMessageId[m.id] && (
                    <div className="mt-3">
                      <div className="rounded-[20px] border border-[#E6E6E6] bg-[#FCFCFC] p-3">
                        <div className="text-[13px] font-semibold text-[#2A2A2A]">
                          {followUpsByMessageId[m.id].question}
                        </div>
                        {followUpsByMessageId[m.id].subtitle && (
                          <div className="mt-1 text-[12px] text-[#8D8D8D]">
                            {followUpsByMessageId[m.id].subtitle}
                          </div>
                        )}
                        <div
                          className={`mt-2.5 ${
                            followUpsByMessageId[m.id].layout === 'chips'
                              ? 'flex flex-wrap gap-2'
                              : 'space-y-2'
                          }`}
                        >
                          {followUpsByMessageId[m.id].options.map((op, idx) => (
                            <button
                              key={op.id}
                              onClick={() => void handleChooseFollowUpOption(m.id, op)}
                              className={`text-left transition-colors ${
                                followUpsByMessageId[m.id].layout === 'chips'
                                  ? `px-3 py-1.5 rounded-full border text-[12px] ${
                                      op.selected
                                        ? 'bg-[#ECECEC] border-[#1F1F1F] text-[#111111]'
                                        : 'bg-white border-[#DADADA] text-[#555555] hover:border-[#BFBFBF]'
                                    }`
                                  : `w-full px-3.5 py-2.5 rounded-[18px] border text-[13px] ${
                                      op.selected
                                        ? 'bg-[#F1F1F1] border-[#1F1F1F] text-[#111111]'
                                        : 'bg-white border-[#DADADA] text-[#444444] hover:bg-[#F8F8F8]'
                                    }`
                              }`}
                            >
                              {followUpsByMessageId[m.id].layout === 'list' ? `${idx + 1}. ${op.label}` : op.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="px-6 pb-6">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDropActive(true);
              }}
              onDragLeave={() => setIsDropActive(false)}
              onDrop={handleDropOnComposer}
              className={`rounded-[28px] bg-white border p-3 transition-colors ${
                isDropActive ? 'border-[#777777] bg-[#F8F8F8]' : 'border-[#DDDDDD]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*,text/*,.txt,.md,.json"
                className="hidden"
                onChange={handleFilePick}
              />
              {attachedAssets.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {attachedAssets.map((asset) => {
                    const AssetIcon = iconForAssetType(asset.type);
                    return (
                      <span
                        key={asset.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#F2F2F2] border border-[#E2E2E2] text-[12px]"
                      >
                        <AssetIcon size={12} />
                        {asset.name}
                        <button onClick={() => removeAsset(asset.id)} className="text-[#8A8A8A] hover:text-black">
                          <X size={12} />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="有问题，尽管问"
                className="w-full min-h-[68px] max-h-56 resize-y bg-transparent outline-none text-[18px] placeholder:text-[#A7A7A7]"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
              />
              <div className="mt-2 flex items-center justify-between">
                <div className="relative flex items-center gap-2">
                  <button
                    onClick={() => {
                      setShowToolMenu((v) => !v);
                      setShowModeMenu(false);
                    }}
                    className="w-8 h-8 rounded-full bg-[#F2F2F2] hover:bg-[#E9E9E9] flex items-center justify-center transition-colors"
                  >
                    <Plus size={16} />
                  </button>

                  <button
                    onClick={() => {
                      setShowModeMenu((v) => !v);
                      setShowToolMenu(false);
                    }}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[#245E8A] bg-[#EAF4FC] hover:bg-[#DDECFA] text-[13px]"
                  >
                    <Sparkles size={14} /> {activeMode} <ChevronDown size={13} />
                  </button>

                  {showToolMenu && (
                    <div className="absolute left-0 bottom-12 w-[238px] rounded-2xl bg-white border border-[#E9E9E9] shadow-2xl p-2 z-20">
                      <button onClick={() => chooseTool('添加照片和文件')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><Paperclip size={15} /> 添加照片和文件</button>
                      <button onClick={() => chooseTool('创建图片')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><Wand2 size={15} /> 创建图片</button>
                      <button onClick={() => chooseTool('深度研究')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><ClipboardCheck size={15} /> 深度研究</button>
                      <button onClick={() => chooseTool('网页搜索')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><Globe size={15} /> 网页搜索</button>
                      <button
                        onMouseEnter={() => setShowToolMore(true)}
                        onClick={() => setShowToolMore((v) => !v)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"
                      >
                        <span className="flex items-center gap-2"><MoreHorizontal size={15} /> 更多</span>
                        <ChevronDown size={13} className="-rotate-90" />
                      </button>

                      {showToolMore && (
                        <div className="absolute left-[244px] bottom-2 w-[170px] rounded-2xl bg-white border border-[#E9E9E9] shadow-2xl p-2">
                          <button onClick={() => chooseTool('代理模式')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><Bot size={15} /> 代理模式</button>
                          <button onClick={() => chooseTool('画布')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><PenLine size={15} /> 画布</button>
                          <button onClick={() => chooseTool('编辑')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><MessageCircle size={15} /> 编辑</button>
                          <button onClick={() => chooseTool('测验')} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F6F6F6] text-left text-[14px]"><FlaskConical size={15} /> 测验</button>
                        </div>
                      )}
                    </div>
                  )}

                  {showModeMenu && (
                    <div className="absolute left-12 bottom-12 w-[180px] rounded-2xl bg-white border border-[#E9E9E9] shadow-2xl p-2 z-20">
                      {MODES.map((m) => (
                        <button
                          key={m}
                          onClick={() => {
                            setActiveMode(m);
                            setShowModeMenu(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-[14px] ${
                            activeMode === m ? 'bg-[#EAF4FC] text-[#245E8A]' : 'hover:bg-[#F6F6F6]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => void handleMvpImageToScript()}
                  disabled={!bootReady || isSending || isMvpGenerating || !activeSessionId}
                  className="mr-2 h-9 min-w-[122px] px-3 py-2 rounded-full border border-[#CFCFCF] bg-[#F7F7F7] text-[12px] leading-none whitespace-nowrap hover:bg-[#EFEFEF] disabled:opacity-50 transition-none"
                >
                  <span className="inline-block min-w-[82px] text-center">{isMvpGenerating ? '生成中...' : '六图直出脚本'}</span>
                </button>
                <button
                  onClick={() => void handleOmniAnalyze()}
                  disabled={!bootReady || isSending || isOmniAnalyzing || !activeSessionId}
                  className="mr-2 h-9 min-w-[108px] px-3 py-2 rounded-full border border-[#DADADA] bg-[#FAFAFA] text-[12px] leading-none whitespace-nowrap hover:bg-[#F1F1F1] disabled:opacity-50 transition-none"
                >
                  <span className="inline-block min-w-[66px] text-center">{isOmniAnalyzing ? '分析中...' : '多模态分析'}</span>
                </button>
                <button
                  onClick={() => void handleGenerateScriptDraft()}
                  disabled={!bootReady || isSending || !activeSessionId}
                  translate="no"
                  className="notranslate mr-2 h-9 min-w-[116px] px-3 py-2 rounded-full border border-[#DADADA] bg-white text-[12px] leading-none whitespace-nowrap hover:bg-[#F4F4F4] disabled:opacity-50 transition-none"
                >
                  <span className="inline-block min-w-[72px] text-center">生成脚本草稿</span>
                </button>
                <button
                  onClick={() => void handleSend()}
                  disabled={!input.trim() || isSending}
                  className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <SendHorizontal size={16} />
                </button>
              </div>
              {isDropActive && (
                <div className="mt-2 text-[12px] text-[#7A7A7A]">松开即可将素材添加到当前对话</div>
              )}
            </div>
          </div>
        </section>

        <aside className="bg-[#F8F8F8] rounded-2xl border border-[#ECECEC] p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[13px] font-semibold text-[#222222]">Asset Library</h3>
            <button className="text-[12px] px-2 py-1 rounded-lg border border-[#DEDEDE] hover:bg-white">
              <FolderOpen size={13} className="inline mr-1" />
              Project
            </button>
          </div>
          <p className="text-[12px] text-[#8E8E8E] mb-3">拖拽素材到中间对话框即可作为上下文输入。</p>
          <div className="grid grid-cols-2 gap-2">
            {libraryAssets.map((asset) => {
              const AssetIcon = iconForAssetType(asset.type);
              return (
                <button
                  key={asset.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-storyvibe-asset', JSON.stringify(asset));
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  onClick={() => addAsset(asset)}
                  className="p-2.5 rounded-xl bg-white border border-[#E6E6E6] hover:border-[#CFCFCF] text-left"
                >
                  <div className="aspect-video rounded-lg bg-[#F1F1F1] mb-2 flex items-center justify-center">
                    <AssetIcon size={16} className="text-[#8A8A8A]" />
                  </div>
                  <div className="text-[11px] text-[#333333] truncate">{asset.name}</div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
