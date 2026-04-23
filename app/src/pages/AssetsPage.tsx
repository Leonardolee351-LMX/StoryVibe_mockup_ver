import { useEffect, useMemo, useRef, useState } from 'react';
import { MOCK_PROJECTS } from '@/lib/constants';
import {
  Plus,
  Search,
  Tag,
  Compass,
  Image,
  Video,
  FileText,
  Music,
  Tablet,
  MoreHorizontal,
  FolderOpen,
  X,
  Check,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

type AssetItem = {
  id: string;
  project_id: string;
  name: string;
  asset_type: 'image' | 'video' | 'text' | 'audio' | 'tablet' | string;
  mime_type: string;
  size_bytes: number;
  role: string;
  purpose: string;
  tags: string[];
  url: string;
  created_at: string;
  updated_at: string;
};

async function apiListAssets(projectId: string) {
  const res = await fetch(`${API_BASE}/api/v1/assets?project_id=${encodeURIComponent(projectId)}`);
  if (!res.ok) throw new Error('list assets failed');
  return (await res.json()) as AssetItem[];
}

async function apiUploadAssets(projectId: string, files: File[]) {
  const form = new FormData();
  for (const f of files) form.append('files', f);
  const res = await fetch(`${API_BASE}/api/v1/assets/upload?project_id=${encodeURIComponent(projectId)}`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error('upload failed');
  return (await res.json()) as AssetItem[];
}

async function apiUpdateAsset(assetId: string, payload: { role?: string; purpose?: string; tags?: string[] }) {
  const res = await fetch(`${API_BASE}/api/v1/assets/${assetId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('update failed');
  return (await res.json()) as AssetItem;
}

const typeIcons: Record<string, React.ElementType> = {
  image: Image,
  video: Video,
  text: FileText,
  audio: Music,
  tablet: Tablet,
};

export default function AssetsPage() {
  const [activeProject, setActiveProject] = useState(MOCK_PROJECTS[0].id);
  const [showUpload, setShowUpload] = useState(false);
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingAsset, setEditingAsset] = useState<AssetItem | null>(null);
  const [editRole, setEditRole] = useState('');
  const [editPurpose, setEditPurpose] = useState('');
  const [editTags, setEditTags] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  const activeProjectData = MOCK_PROJECTS.find((p) => p.id === activeProject);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      setError('');
      try {
        const list = await apiListAssets(activeProject);
        setAssets(list);
      } catch {
        setError('无法加载资产列表：请确认后端已启动。');
        setAssets([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [activeProject]);

  const filteredAssets = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter((a) => a.name.toLowerCase().includes(q) || (a.role || '').toLowerCase().includes(q));
  }, [assets, query]);

  const onPickFiles = (files: FileList | null) => {
    if (!files?.length) return;
    void (async () => {
      setLoading(true);
      setError('');
      try {
        await apiUploadAssets(activeProject, Array.from(files));
        const list = await apiListAssets(activeProject);
        setAssets(list);
        setShowUpload(false);
      } catch {
        setError('上传失败：请确认后端 assets/upload 可用。');
      } finally {
        setLoading(false);
      }
    })();
  };

  const openMetaEditor = (asset: AssetItem) => {
    setEditingAsset(asset);
    setEditRole(asset.role || '');
    setEditPurpose(asset.purpose || '');
    setEditTags((asset.tags || []).join(','));
  };

  const saveMeta = async () => {
    if (!editingAsset) return;
    setSavingMeta(true);
    try {
      const tags = editTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const updated = await apiUpdateAsset(editingAsset.id, { role: editRole.trim(), purpose: editPurpose.trim(), tags });
      setAssets((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setEditingAsset(null);
    } catch {
      setError('保存元数据失败：请确认后端 assets/{id} 可写。');
    } finally {
      setSavingMeta(false);
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-[18px] font-bold text-[#111111] tracking-wide">ASSETS</h2>
        <div className="text-[18px] font-bold text-[#111111]">
          {activeProjectData?.name.toUpperCase()}
        </div>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-[1fr_1fr_auto] gap-4 mb-6">
        <button 
          onClick={() => setShowUpload(false)}
          className={`p-6 rounded-xl border-2 transition-all text-left ${
            !showUpload ? 'border-black bg-[#FAFAFA]' : 'border-[#E5E5E5] bg-white hover:border-[#D4D4D4]'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <FolderOpen size={20} className="text-[#111111]" />
            <span className="text-[15px] font-semibold text-[#111111]">File Explorer</span>
          </div>
          <p className="text-[12px] text-[#666666]">Browse and organize your project assets</p>
        </button>

        <button 
          onClick={() => setShowUpload(true)}
          className={`p-6 rounded-xl border-2 transition-all text-left ${
            showUpload ? 'border-black bg-[#FAFAFA]' : 'border-[#E5E5E5] bg-white hover:border-[#D4D4D4]'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <Plus size={20} className="text-[#111111]" />
            <span className="text-[15px] font-semibold text-[#111111]">Find Your New Dream!</span>
          </div>
          <p className="text-[12px] text-[#666666]">Upload new assets or generate from AI</p>
        </button>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5E5E5] rounded-lg text-[13px] text-[#666666]">
            <Search size={14} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="flex-1 outline-none bg-transparent text-[13px] text-[#111]"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5E5E5] rounded-lg text-[13px] text-[#666666] hover:bg-[#F5F5F5]">
            <Tag size={14} /> Category
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5E5E5] rounded-lg text-[13px] text-[#666666] hover:bg-[#F5F5F5]">
            <Compass size={14} /> Exploration
          </button>
        </div>
      </div>

      {error && <div className="mb-6 bg-white border border-[#E5E5E5] rounded-xl p-4 text-[13px] text-[#666]">{error}</div>}

      {/* Project Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto">
        {MOCK_PROJECTS.map((project) => (
          <button
            key={project.id}
            onClick={() => { setActiveProject(project.id); setShowUpload(false); }}
            className={`px-4 py-2.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all ${
              activeProject === project.id
                ? 'bg-black text-white'
                : 'bg-[#F5F5F5] text-[#666666] hover:bg-[#EEEEEE]'
            }`}
          >
            {project.name}
          </button>
        ))}
        <button className="w-9 h-9 rounded-full bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE] transition-all">
          <Plus size={16} />
        </button>
      </div>

      {/* Upload Zone */}
      {showUpload && (
        <div
          className="mb-6 border-2 border-dashed border-[#D4D4D4] rounded-2xl p-16 text-center hover:border-[#999999] transition-all bg-[#FAFAFA]"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onPickFiles(e.dataTransfer.files);
          }}
        >
          <div className="w-16 h-16 rounded-2xl bg-[#F5F5F5] flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </div>
          <h3 className="text-[16px] font-medium text-[#111111] mb-1">Drag File into box to add</h3>
          <p className="text-[13px] text-[#666666] mb-4">Image / Video / Text</p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mx-auto px-4 py-2 rounded-lg bg-black text-white text-[13px] hover:bg-[#222]"
          >
            选择文件
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            accept="image/*,video/*,text/plain"
            onChange={(e) => onPickFiles(e.target.files)}
          />
          <p className="text-[11px] text-[#999999] mt-3">上传后可在 Generate/Script 通过 asset_id 引用</p>
        </div>
      )}

      {/* Asset Grid */}
      {!showUpload && (
        <div className="grid grid-cols-5 gap-4">
          {filteredAssets.map((asset) => {
            const type = (asset.asset_type || 'image') as keyof typeof typeIcons;
            const TypeIcon = typeIcons[type] || Image;
            const src = asset.url ? `${API_BASE}${asset.url}` : '';
            return (
              <div
                key={asset.id}
                className="aspect-square bg-[#F5F5F5] rounded-xl group hover:bg-[#EEEEEE] transition-all cursor-pointer relative overflow-hidden border border-[#E5E5E5]"
              >
                {asset.asset_type === 'image' && src && (
                  <img src={src} alt={asset.name} className="absolute inset-0 w-full h-full object-cover" />
                )}
                {asset.asset_type === 'video' && src && (
                  <video src={src} className="absolute inset-0 w-full h-full object-cover" muted playsInline />
                )}
                {(asset.asset_type === 'text' || !src) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <TypeIcon size={24} className="text-[#CCCCCC] group-hover:text-[#999999] transition-colors mb-1" />
                    <span className="text-[10px] uppercase tracking-wider text-[#CCCCCC] group-hover:text-[#999999]">{asset.asset_type}</span>
                  </div>
                )}
                <div className="absolute left-2 bottom-2 right-2 bg-white/85 backdrop-blur rounded-lg px-2 py-1">
                  <div className="text-[11px] font-medium text-[#111] truncate">{asset.name}</div>
                  <div className="text-[10px] text-[#777] truncate">{asset.role || 'unassigned'}</div>
                </div>
                <button
                  onClick={() => openMetaEditor(asset)}
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal size={12} className="text-[#666666]" />
                </button>
              </div>
            );
          })}
          {!loading && filteredAssets.length === 0 && (
            <div className="col-span-5 bg-white border border-[#E5E5E5] rounded-xl p-6 text-[13px] text-[#666]">
              还没有资产，点击 “Find Your New Dream!” 上传。
            </div>
          )}
        </div>
      )}

      {editingAsset && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-6" onClick={() => setEditingAsset(null)}>
          <div className="w-full max-w-[520px] bg-white rounded-2xl border border-[#E5E5E5] p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-[14px] font-semibold text-[#111]">编辑资产信息</div>
              <button onClick={() => setEditingAsset(null)} className="w-8 h-8 rounded-lg hover:bg-[#F5F5F5] flex items-center justify-center">
                <X size={16} />
              </button>
            </div>
            <div className="text-[12px] text-[#777] mb-4">{editingAsset.name}</div>
            <div className="grid gap-3">
              <input
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                placeholder="role（如：开场主素材）"
                className="w-full border border-[#E5E5E5] rounded-xl px-3 py-2 text-[13px] outline-none"
              />
              <input
                value={editPurpose}
                onChange={(e) => setEditPurpose(e.target.value)}
                placeholder="purpose（如：建立情绪氛围）"
                className="w-full border border-[#E5E5E5] rounded-xl px-3 py-2 text-[13px] outline-none"
              />
              <input
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                placeholder="tags（逗号分隔）"
                className="w-full border border-[#E5E5E5] rounded-xl px-3 py-2 text-[13px] outline-none"
              />
            </div>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                onClick={() => setEditingAsset(null)}
                className="px-4 py-2 rounded-lg border border-[#E5E5E5] text-[13px] text-[#666] hover:bg-[#F5F5F5]"
              >
                取消
              </button>
              <button
                onClick={() => void saveMeta()}
                disabled={savingMeta}
                className="px-4 py-2 rounded-lg bg-black text-white text-[13px] hover:bg-[#222] inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Check size={14} /> 保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Button */}
      <button 
        className="fixed bottom-8 right-8 w-14 h-14 bg-white rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.12)] flex items-center justify-center text-[#111111] hover:shadow-[0_6px_24px_rgba(0,0,0,0.16)] transition-all z-40 group"
        title="Click me to awake AI Function!"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
        <span className="absolute right-full mr-3 px-3 py-1.5 bg-black text-white text-[11px] rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Click me to awake AI Function!
        </span>
      </button>
    </div>
  );
}
