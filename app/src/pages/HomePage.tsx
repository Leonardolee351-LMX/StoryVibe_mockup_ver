import { useEffect, useRef, useState } from 'react';
import { type PendingAsset, useAppStore } from '@/stores/useAppStore';
import { QUICK_MODES, TRENDING_ITEMS, TRENDING_TABS } from '@/lib/constants';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  FolderOpen,
  ChevronDown,
  AtSign,
  Sparkles,
  FileText,
  Zap,
  LayoutGrid,
  Search,
  X,
  Upload,
  Film,
  Check,
} from 'lucide-react';

const modeIconMap: Record<string, React.ElementType> = {
  Sparkles,
  FileText,
  Zap,
  LayoutGrid,
};

export default function HomePage() {
  const navigate = useNavigate();
  const { setPendingChat } = useAppStore();
  const [activeTab, setActiveTab] = useState('Recent');
  const [inputText, setInputText] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAssetPicker, setShowAssetPicker] = useState(false);
  const [homeAssets, setHomeAssets] = useState<PendingAsset[]>([]);
  const [assetRoles, setAssetRoles] = useState<Record<string, string>>({});
  const [assetPurposes, setAssetPurposes] = useState<Record<string, string>>({});
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewAnalysis, setPreviewAnalysis] = useState<string>('');
  const [previewQuestion, setPreviewQuestion] = useState<string>('');
  const [previewOptions, setPreviewOptions] = useState<string[]>([]);
  const [trendingRemote, setTrendingRemote] = useState<Array<{ id: string; title: string; creator: string; category: string }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const homeFileMapRef = useRef<Record<string, File>>({});

  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

  type HomeAsset = PendingAsset & { previewUrl?: string };

  const assetList = homeAssets as HomeAsset[];

  const mapFileTypeToAssetType = (fileType: string): PendingAsset['type'] => {
    if (fileType.startsWith('video')) return 'video';
    if (fileType.startsWith('text')) return 'text';
    return 'image';
  };

  const handleGenerate = () => {
    const text = inputText.trim() || '请根据我的输入与素材做初步分析，并给出下一轮引导问题。';
    const roleLines = homeAssets
      .map((a) => ({ ...a, role: assetRoles[a.id]?.trim() }))
      .filter((a) => a.role)
      .map((a) => `- @${a.name}: ${a.role}`);
    const enrichedText = roleLines.length ? `${text}\n\n[素材用途说明]\n${roleLines.join('\n')}` : text;
    const normalizedAssets = buildNormalizedAssets();
    setPendingChat({
      id: `home-${Date.now()}`,
      text: enrichedText,
      assets: normalizedAssets,
      origin: previewAnalysis ? 'home-preview' : 'home',
      previewSummary: previewAnalysis || '',
    });
    navigate('/generate');
  };

  const addFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const incoming: HomeAsset[] = Array.from(files).map((f) => ({
      id: `home-upload-${f.name}-${f.lastModified}`,
      name: f.name,
      type: mapFileTypeToAssetType(f.type),
      source: 'upload',
      size: `${Math.max(1, Math.round(f.size / 1024))}KB`,
      previewUrl: f.type.startsWith('image') || f.type.startsWith('video') ? URL.createObjectURL(f) : undefined,
    }));

    for (const f of Array.from(files)) {
      const localId = `home-upload-${f.name}-${f.lastModified}`;
      homeFileMapRef.current[localId] = f;
    }
    setHomeAssets((prev) => [...prev, ...incoming]);
  };

  const syncHomeAssetsToBackend = async () => {
    const uploadFiles = homeAssets
      .filter((a) => a.source === 'upload')
      .map((a) => homeFileMapRef.current[a.id])
      .filter(Boolean);
    if (!uploadFiles.length) return;
    const form = new FormData();
    for (const f of uploadFiles) form.append('files', f);
    try {
      const res = await fetch(`${API_BASE}/api/v1/assets/upload?project_id=default`, { method: 'POST', body: form });
      if (!res.ok) return;
      const items = (await res.json()) as Array<{ id: string; name: string; asset_type: string; url: string; size_bytes: number }>; 
      const next: HomeAsset[] = items.map((it) => ({
        id: it.id,
        name: it.name,
        type: (it.asset_type as PendingAsset['type']) || 'image',
        source: 'upload',
        size: `${Math.max(1, Math.round((it.size_bytes || 0) / 1024))}KB`,
        previewUrl: it.asset_type === 'image' || it.asset_type === 'video' ? `${API_BASE}${it.url}` : undefined,
      }));
      setHomeAssets((prev) => {
        const kept = prev.filter((a) => a.source === 'library');
        return [...kept, ...next];
      });
      homeFileMapRef.current = {};
    } catch {
      // ignore upload failure; keep local preview
    }
  };

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/community/templates`);
        if (!res.ok) return;
        const items = (await res.json()) as Array<{ id: string; title: string; creator: string; category: string }>;
        setTrendingRemote(items);
      } catch {
        setTrendingRemote([]);
      }
    })();
  }, [API_BASE]);

  const buildNormalizedAssets = (): PendingAsset[] =>
    homeAssets.map((a) => ({
      ...a,
      asset_id: a.id,
      role: assetRoles[a.id]?.trim() || 'reference',
      purpose: assetPurposes[a.id]?.trim() || assetRoles[a.id]?.trim() || '',
    }));

  const insertAssetMention = (asset: PendingAsset) => {
    setInputText((prev) => `${prev}${prev ? ' ' : ''}@${asset.name}`);
    setShowAssetPicker(false);
    setTimeout(() => composerRef.current?.focus(), 0);
  };

  const triggerQuickMode = (modeId: string) => {
    const normalizedAssets = buildNormalizedAssets();
    if (modeId === 'script-first') {
      navigate('/script');
      return;
    }

    if (modeId === 'guided') {
      setPendingChat({
        id: `quick-guided-${Date.now()}`,
        text: inputText.trim() || '我想从引导问题开始，请先帮我澄清视频目标、受众、风格和时长。',
        assets: normalizedAssets,
        origin: 'home',
        quickMode: 'guided',
      });
      navigate('/generate');
      return;
    }

    if (modeId === 'direct') {
      setPendingChat({
        id: `quick-direct-${Date.now()}`,
        text:
          inputText.trim() ||
          '请直接基于现有输入与素材输出一个15秒可执行脚本，包含分段镜头、文案与转场说明。',
        assets: normalizedAssets,
        origin: 'home',
        quickMode: 'direct',
      });
      navigate('/generate');
      return;
    }

    // split view assets
    setPendingChat({
      id: `quick-split-${Date.now()}`,
      text:
        inputText.trim() ||
        '请开启素材并排创作流程：我会边看素材边插入到对话，请持续追问并帮我组织脚本。',
      assets: normalizedAssets,
      origin: 'home',
      quickMode: 'split',
    });
    navigate('/generate');
  };

  const analyzeOnHome = async () => {
    const text = inputText.trim() || '请先根据素材做意图分析并给出一个下一问。';
    setPreviewLoading(true);
    try {
      const omniRes = await fetch(`${API_BASE}/api/v1/omni/route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          assets: homeAssets.map((a) => ({
            asset_id: a.id,
            name: a.name,
            type: a.type,
            source: a.source,
            role: assetRoles[a.id]?.trim() || 'reference',
            purpose: assetPurposes[a.id]?.trim() || '',
          })),
        }),
      });
      if (!omniRes.ok) throw new Error('omni route failed');
      const omni = (await omniRes.json()) as {
        routed_intent?: string;
        chosen_models?: Record<string, string>;
        summary?: string;
        results?: { router?: string; analysis?: string };
      };
      const models = Object.entries(omni.chosen_models || {})
        .map(([k, v]) => `${k}:${v}`)
        .join(' / ');
      const analysis =
        (omni.results?.analysis || '') +
        (omni.results?.router ? `\n\n[Router]\n${omni.results.router}` : '');
      setPreviewAnalysis(
        [
          `路由意图：${omni.routed_intent || 'analysis'}`,
          `模型：${models || '未返回'}`,
          omni.summary || '',
          analysis || '已完成多模态预览分析。',
        ]
          .filter(Boolean)
          .join('\n')
      );
      setPreviewQuestion('下一步你希望怎么继续？');
      setPreviewOptions(['切到 Generate 深入对话', '直接生成脚本草稿', '继续补充素材与约束']);
    } catch {
      setPreviewAnalysis('分析失败，请确认后端在线后重试。');
      setPreviewQuestion('要不要先切到 Generate 继续？');
      setPreviewOptions(['切到 Generate', '继续在首页完善输入']);
    } finally {
      setPreviewLoading(false);
    }
  };

  useEffect(
    () => () => {
      (homeAssets as HomeAsset[]).forEach((a) => {
        if (a.previewUrl?.startsWith('blob:')) URL.revokeObjectURL(a.previewUrl);
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section>
        <h1 className="text-[40px] font-bold text-[#111111] leading-tight mb-8">
          What will you<br />
          <span className="italic text-[#999999] font-normal">dream</span> into life today?
        </h1>

        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex gap-4">
            <button
              onClick={() => setShowUploadModal(true)}
              className="w-16 h-16 rounded-xl border-2 border-dashed border-[#D4D4D4] flex items-center justify-center text-[#999999] hover:border-[#999999] shrink-0 transition-all"
            >
              <Plus size={24} />
            </button>
            <div className="flex-1">
              {assetList.length > 0 && (
                <div className="mb-3">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {assetList.map((asset) => (
                      <div key={asset.id} className="w-16 shrink-0">
                        <div className="w-16 h-12 rounded-lg border border-[#E1E1E1] bg-[#F5F5F5] overflow-hidden mb-1 relative">
                          {asset.type === 'image' && asset.previewUrl ? (
                            <img src={asset.previewUrl} alt={asset.name} className="w-full h-full object-cover" />
                          ) : asset.type === 'video' && asset.previewUrl ? (
                            <video src={asset.previewUrl} className="w-full h-full object-cover" muted />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#9A9A9A]">
                              {asset.type === 'text' ? <FileText size={14} /> : <Film size={14} />}
                            </div>
                          )}
                        </div>
                        <div className="text-[10px] text-[#666] truncate">@{asset.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {homeAssets.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {homeAssets.map((asset) => (
                    <span key={asset.id} className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#F3F3F3] border border-[#E2E2E2] text-[11px]">
                      {asset.type === 'video' ? <Film size={11} /> : asset.type === 'text' ? <FileText size={11} /> : <LayoutGrid size={11} />}
                      @{asset.name}
                    </span>
                  ))}
                </div>
              )}
              <textarea
                ref={composerRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="描述你的想法，也可以先上传图片/视频/TXT，系统会先分析多模态内容，再引导你补齐需求。"
                className="w-full min-h-[80px] resize-none text-[14px] text-[#111111] placeholder:text-[#999999] outline-none bg-transparent leading-relaxed"
              />
            </div>
          </div>

          {/* Bottom Actions */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#F5F5F5]">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[13px] text-[#666666] hover:bg-[#F5F5F5] transition-all"
              >
                <FolderOpen size={14} />
                Add Assets
              </button>
              <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[13px] text-[#666666] hover:bg-[#F5F5F5] transition-all">
                Guided Script Flow
                <ChevronDown size={14} />
              </button>
              <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[13px] text-[#666666] hover:bg-[#F5F5F5] transition-all">
                9:16 &middot; 15s &middot; 720p
                <ChevronDown size={14} />
              </button>
              <button
                onClick={() => setShowAssetPicker((v) => !v)}
                className="w-8 h-8 rounded-lg border border-[#E5E5E5] flex items-center justify-center text-[#666666] hover:bg-[#F5F5F5] transition-all"
              >
                <AtSign size={14} />
              </button>
              <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[13px] text-[#666666] hover:bg-[#F5F5F5] transition-all">
                Standard
                <ChevronDown size={14} />
              </button>
            </div>
            <button
              onClick={handleGenerate}
              className="px-6 py-2.5 bg-black text-white text-[13px] font-medium rounded-full hover:bg-[#333] transition-colors"
            >
              Generate Script
            </button>
            <button
              onClick={() => void analyzeOnHome()}
              className="ml-2 px-4 py-2.5 border border-[#DEDEDE] bg-white text-[#444] text-[13px] rounded-full hover:bg-[#F7F7F7]"
            >
                {previewLoading ? '分析中...' : '多模态预览分析'}
            </button>
          </div>
        </div>
        {showAssetPicker && (
          <div className="mt-3 bg-white border border-[#E7E7E7] rounded-xl p-3 shadow-sm">
            <div className="text-[12px] text-[#666] mb-2">选择要引用的素材（点击“引用”插入到输入框）</div>
            <div className="grid grid-cols-3 gap-2 max-h-[220px] overflow-y-auto">
              {assetList.length === 0 && <div className="text-[12px] text-[#999] col-span-3">暂无素材，请先点击 + 上传。</div>}
              {assetList.map((asset) => (
                <div key={asset.id} className="border border-[#E6E6E6] rounded-lg p-2">
                  <div className="h-16 rounded bg-[#F5F5F5] overflow-hidden mb-1.5">
                    {asset.type === 'image' && asset.previewUrl ? (
                      <img src={asset.previewUrl} alt={asset.name} className="w-full h-full object-cover" />
                    ) : asset.type === 'video' && asset.previewUrl ? (
                      <video src={asset.previewUrl} className="w-full h-full object-cover" muted />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#999]">
                        {asset.type === 'text' ? <FileText size={14} /> : <Film size={14} />}
                      </div>
                    )}
                  </div>
                  <div className="text-[11px] truncate mb-1">@{asset.name}</div>
                  <input
                    value={assetRoles[asset.id] || ''}
                    onChange={(e) => setAssetRoles((prev) => ({ ...prev, [asset.id]: e.target.value }))}
                    placeholder="角色（如：开场主素材）"
                    className="w-full text-[11px] px-2 py-1 border border-[#E3E3E3] rounded mb-1 outline-none"
                  />
                  <input
                    value={assetPurposes[asset.id] || ''}
                    onChange={(e) => setAssetPurposes((prev) => ({ ...prev, [asset.id]: e.target.value }))}
                    placeholder="用途（如：建立情绪氛围）"
                    className="w-full text-[11px] px-2 py-1 border border-[#E3E3E3] rounded mb-1.5 outline-none"
                  />
                  <button
                    onClick={() => insertAssetMention(asset)}
                    className="w-full text-[11px] px-2 py-1 rounded border border-[#DADADA] hover:bg-[#F5F5F5]"
                  >
                    引用
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        {(previewAnalysis || previewQuestion) && (
          <div className="mt-4 bg-white border border-[#E9E9E9] rounded-2xl p-4">
            <div className="text-[11px] uppercase tracking-wide text-[#8B8B8B] mb-1">轻量分析预览</div>
            <p className="text-[13px] text-[#2F2F2F] whitespace-pre-wrap leading-relaxed">{previewAnalysis}</p>
            <div className="mt-3">
              <div className="text-[11px] text-[#8A8A8A] mb-2">
                提示：图片/视频/文档深度解析需要接入对应多模态 API，当前优先为演示流程。
              </div>
              <div className="text-[13px] font-medium text-[#222] mb-2">{previewQuestion}</div>
              <div className="flex flex-wrap gap-2">
                {previewOptions.map((op) => (
                  <button
                    key={op}
                    onClick={() => setInputText((prev) => `${prev}${prev ? '\n' : ''}${op}`)}
                    className="px-3 py-1.5 rounded-full border border-[#D8D8D8] bg-[#FAFAFA] hover:bg-[#F1F1F1] text-[12px]"
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {showUploadModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4" onClick={() => setShowUploadModal(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div
            className="relative w-full max-w-[760px] bg-white rounded-2xl border border-[#E6E6E6] shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-[18px] font-semibold text-[#111111]">添加多模态素材</h3>
                <p className="text-[13px] text-[#777777] mt-1">支持图片、视频、TXT；上传后会参与意图识别与脚本引导。</p>
              </div>
              <button onClick={() => setShowUploadModal(false)} className="w-8 h-8 rounded-full hover:bg-[#F5F5F5] flex items-center justify-center">
                <X size={16} />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,video/*,.txt,text/*"
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />

            <div
              className="border-2 border-dashed border-[#D7D7D7] rounded-2xl p-10 text-center bg-[#FAFAFA]"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addFiles(e.dataTransfer.files);
              }}
            >
              <Upload size={24} className="mx-auto text-[#8D8D8D] mb-2" />
              <p className="text-[14px] text-[#333333] mb-1">拖拽文件到这里，或点击选择本地文件</p>
              <p className="text-[12px] text-[#9A9A9A] mb-4">Image / Video / TXT</p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-lg border border-[#DDDDDD] bg-white text-[13px] hover:bg-[#F5F5F5]"
              >
                选择文件
              </button>
            </div>

            {assetList.length > 0 && (
              <div className="mt-4">
                <div className="text-[12px] text-[#7A7A7A] mb-2">已添加素材（{assetList.length}）</div>
                <div className="grid grid-cols-6 gap-2">
                  {assetList.map((asset) => (
                    <div key={asset.id} className="border border-[#E2E2E2] rounded-lg p-2">
                      <div className="h-14 rounded bg-[#F5F5F5] overflow-hidden mb-1">
                        {asset.type === 'image' && asset.previewUrl ? (
                          <img src={asset.previewUrl} alt={asset.name} className="w-full h-full object-cover" />
                        ) : asset.type === 'video' && asset.previewUrl ? (
                          <video src={asset.previewUrl} className="w-full h-full object-cover" muted />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#9A9A9A]">
                            {asset.type === 'text' ? <FileText size={12} /> : <Film size={12} />}
                          </div>
                        )}
                      </div>
                      <div className="text-[10px] truncate text-[#555]">{asset.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 rounded-lg border border-[#E0E0E0] text-[13px] hover:bg-[#F5F5F5]"
              >
                继续添加
              </button>
              <button
                onClick={() => {
                  void syncHomeAssetsToBackend();
                  setShowUploadModal(false);
                  setShowAssetPicker(true);
                }}
                className="px-4 py-2 rounded-lg bg-black text-white text-[13px] hover:bg-[#222] inline-flex items-center gap-1"
              >
                <Check size={14} />
                完成选择
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Mode Cards */}
      <section>
        <div className="grid grid-cols-4 gap-4">
          {QUICK_MODES.map((mode) => {
            const IconComp = modeIconMap[mode.icon] || Sparkles;
            return (
              <button
                key={mode.id}
                onClick={() => triggerQuickMode(mode.id)}
                className="bg-[#F5F5F5] rounded-xl p-5 text-left hover:bg-[#EEEEEE] transition-all group"
              >
                <IconComp size={22} className="text-[#111111] mb-3" strokeWidth={1.5} />
                <h3 className="text-[15px] font-semibold text-[#111111] mb-1">{mode.title}</h3>
                <p className="text-[13px] text-[#666666] leading-relaxed">{mode.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Trending Inspirations */}
      <section>
        <h2 className="text-[20px] font-semibold text-[#111111] mb-4">Trending Inspirations</h2>

        {/* Filter Tabs */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            {TRENDING_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-black text-white'
                    : 'bg-[#F5F5F5] text-[#666666] hover:bg-[#EEEEEE]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E5E5E5] text-[13px] text-[#666666]">
              <Search size={14} />
              <span>Search templates...</span>
            </div>
            <button
              onClick={() => navigate('/community')}
              className="text-[13px] text-[#666666] hover:text-[#111111] font-medium flex items-center gap-1"
            >
              View All <span className="text-[11px]">&rarr;</span>
            </button>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-4 gap-4">
          {(trendingRemote.length ? trendingRemote : TRENDING_ITEMS).map((item) => (
            <div key={item.id} className="group cursor-pointer" onClick={() => navigate('/community')}>
              <div className="aspect-[3/4] bg-[#E5E5E5] rounded-xl mb-3 relative overflow-hidden group-hover:bg-[#D4D4D4] transition-all">
                <div className="absolute inset-0 flex items-center justify-center text-[#CCCCCC]">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="M21 15l-5-5L5 21" />
                  </svg>
                </div>
              </div>
              <h3 className="text-[14px] font-semibold text-[#111111]">{item.title}</h3>
              <p className="text-[12px] text-[#999999]">{item.creator}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
