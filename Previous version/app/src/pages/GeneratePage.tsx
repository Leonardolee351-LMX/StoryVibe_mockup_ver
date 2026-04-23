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
} from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

type ChatMode = '思考中' | '脚本规划' | '风格润色' | '代理模式';
type ToolType = '添加照片和文件' | '创建图片' | '深度研究' | '网页搜索' | '代理模式' | '画布' | '编辑' | '测验';

type SessionMeta = {
  id: string;
  title: string;
  updatedAt: string;
};

type AssetItem = {
  id: string;
  name: string;
  type: 'image' | 'video' | 'text';
  source: 'library' | 'upload';
  size?: string;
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
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
const SESSION_CACHE_KEY = 'storyvibe.generate.sessions.v1';
const ATTACHED_ASSET_KEY = 'storyvibe.generate.attached-assets.v1';

const MODES: ChatMode[] = ['思考中', '脚本规划', '风格润色', '代理模式'];
const LIBRARY_ASSETS: AssetItem[] = [
  { id: 'a1', name: 'dream_corridor_ref_01.png', type: 'image', source: 'library' },
  { id: 'a2', name: 'moody_light_palette.jpg', type: 'image', source: 'library' },
  { id: 'a3', name: 'slow_pan_reference.mp4', type: 'video', source: 'library' },
  { id: 'a4', name: 'voice_over_notes.txt', type: 'text', source: 'library' },
  { id: 'a5', name: 'nostalgia_style_board.png', type: 'image', source: 'library' },
  { id: 'a6', name: 'city_rain_footage.mp4', type: 'video', source: 'library' },
];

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
      assets: assets.map((a) => ({ name: a.name, type: a.type, source: a.source })),
      style_preferences: { mode },
    }),
  });
  if (!res.ok) throw new Error('chat failed');
  return res.json() as Promise<ChatApiResponse>;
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
  const { pendingChat, clearPendingChat, setActiveNav } = useAppStore();
  const [sessions, setSessions] = useState<SessionMeta[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [activeMode, setActiveMode] = useState<ChatMode>('思考中');
  const [search, setSearch] = useState('');

  const [showToolMenu, setShowToolMenu] = useState(false);
  const [showToolMore, setShowToolMore] = useState(false);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [isDropActive, setIsDropActive] = useState(false);
  const [attachedAssets, setAttachedAssets] = useState<AssetItem[]>([]);
  const [followUpsByMessageId, setFollowUpsByMessageId] = useState<Record<string, FollowUpUI>>({});
  const consumedPendingIdRef = useRef<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_CACHE_KEY);
    const parsed = raw ? (JSON.parse(raw) as SessionMeta[]) : [];
    if (parsed.length) {
      setSessions(parsed);
      setActiveSessionId(parsed[0].id);
      return;
    }
    void handleCreateSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setActiveNav('generate');
  }, [setActiveNav]);

  useEffect(() => {
    if (!activeSessionId) return;
    void loadMessages(activeSessionId);
  }, [activeSessionId]);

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
    void sendMessage(
      pendingChat.text,
      pendingChat.assets.map((a) => ({
        id: a.id,
        name: a.name,
        type: a.type,
        source: a.source,
        size: a.size,
      }))
    );
    clearPendingChat();
  }, [pendingChat, activeSessionId, clearPendingChat]);

  useEffect(() => {
    localStorage.setItem(SESSION_CACHE_KEY, JSON.stringify(sessions));
  }, [sessions]);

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
    const next: SessionMeta = {
      id: created.id,
      title: created.title,
      updatedAt: created.updated_at,
    };
    setSessions((prev) => [next, ...prev]);
    setActiveSessionId(next.id);
    setMessages([]);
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
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, title: s.title === 'Untitled Session' ? text.slice(0, 22) : s.title, updatedAt: new Date().toISOString() }
            : s
        )
      );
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
    const next = Array.from(files).map((f) => ({
      id: `upload-${f.name}-${f.lastModified}`,
      name: f.name,
      type: mapFileTypeToAssetType(f.type),
      source: 'upload' as const,
      size: `${Math.max(1, Math.round(f.size / 1024))}KB`,
    }));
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
      const dropped = Array.from(e.dataTransfer.files).map((f) => ({
        id: `upload-${f.name}-${f.lastModified}`,
        name: f.name,
        type: mapFileTypeToAssetType(f.type),
        source: 'upload' as const,
        size: `${Math.max(1, Math.round(f.size / 1024))}KB`,
      }));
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

  return (
    <div className="pb-12 bg-white">
      <div className="flex items-center gap-4 mb-5">
        <h2 className="text-[18px] font-bold text-[#111111] tracking-wide">GENERATE</h2>
        <span className="text-[#D4D4D4]">|</span>
        <span className="text-[13px] text-[#666666]">Agent Workspace</span>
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
              <button
                key={s.id}
                onClick={() => setActiveSessionId(s.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors ${
                  s.id === activeSessionId ? 'bg-white border border-[#E4E4E4]' : 'hover:bg-white/70'
                }`}
              >
                <div className="text-[12px] font-medium truncate">{s.title}</div>
                <div className="text-[10px] text-[#A3A3A3] mt-0.5">{formatTime(s.updatedAt)}</div>
              </button>
            ))}
          </div>
        </aside>

        <section className="bg-[#FAFAFA] text-[#1A1A1A] rounded-2xl border border-[#EBEBEB] flex flex-col">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {messages.length === 0 && (
              <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center">
                <h1 className="text-[52px] font-semibold tracking-tight mb-3 text-[#222222]">你在忙什么？</h1>
                <p className="text-[#8E8E8E] text-[14px]">{modeToHint(activeMode)}</p>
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
            {LIBRARY_ASSETS.map((asset) => {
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
