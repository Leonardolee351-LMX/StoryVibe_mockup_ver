import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, ChevronDown, Table2, LayoutGrid, Image } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

type ScriptResponse = {
  id: string;
  session_id: string;
  title: string;
  latest_content: Record<string, any>;
  created_at: string;
  updated_at: string;
};

type ScriptVersionItem = {
  id: string;
  script_id: string;
  version_tag: string;
  summary: string;
  content_json: Record<string, any>;
  created_at: string;
};

async function apiCreateScriptVersion(scriptId: string, versionTag: string, summary: string, contentJson: Record<string, any>) {
  const res = await fetch(`${API_BASE}/api/v1/scripts/${scriptId}/versions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ version_tag: versionTag, summary, content_json: contentJson }),
  });
  if (!res.ok) throw new Error('save version failed');
  return (await res.json()) as ScriptVersionItem;
}

export default function ScriptPage() {
  const navigate = useNavigate();
  const params = useParams();
  const [historyOpen] = useState(true);
  const [selectedVersion, setSelectedVersion] = useState<string>('');
  const [script, setScript] = useState<ScriptResponse | null>(null);
  const [versions, setVersions] = useState<ScriptVersionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'storyboard'>('table');
  const [draftEdits, setDraftEdits] = useState<Record<string, any> | null>(null);
  const [saving, setSaving] = useState(false);

  const scriptId = params.scriptId || localStorage.getItem('storyvibe.lastScriptId') || '';

  useEffect(() => {
    if (!scriptId) return;
    void (async () => {
      setLoading(true);
      setError('');
      try {
        const sRes = await fetch(`${API_BASE}/api/v1/scripts/${scriptId}`);
        if (!sRes.ok) throw new Error('script not found');
        const s = (await sRes.json()) as ScriptResponse;
        setScript(s);

        const vRes = await fetch(`${API_BASE}/api/v1/scripts/${scriptId}/versions`);
        if (!vRes.ok) throw new Error('versions not found');
        const v = (await vRes.json()) as ScriptVersionItem[];
        setVersions(v);
        if (v.length && !selectedVersion) setSelectedVersion(v[0].id);
      } catch {
        setError('无法加载脚本：请先在 Generate 生成脚本草稿。');
        setScript(null);
        setVersions([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [scriptId]);

  const activeContent = useMemo(() => {
    const picked = versions.find((x) => x.id === selectedVersion);
    return picked?.content_json || script?.latest_content || {};
  }, [versions, selectedVersion, script]);

  useEffect(() => {
    setDraftEdits(JSON.parse(JSON.stringify(activeContent || {})));
  }, [selectedVersion, scriptId]);

  const draft = draftEdits || activeContent;

  const sequences = (draft.sequences as any[]) || [];
  const storyCandidates = (draft.story_candidates as Array<{ title?: string; premise?: string; tone?: string; why_fit?: string }>) || [];
  const projectSummary = (draft.project_summary as any) || {};
  const globalDirection = (draft.global_direction as any) || {};
  const outputSpecs = (globalDirection.output_specs as any) || {};

  const saveNewVersion = async () => {
    if (!scriptId) return;
    setSaving(true);
    setError('');
    try {
      const nextTag = `v${versions.length + 1}.0`;
      const summary = 'Script 工作台手动保存版本';
      const created = await apiCreateScriptVersion(scriptId, nextTag, summary, draft);
      const vRes = await fetch(`${API_BASE}/api/v1/scripts/${scriptId}/versions`);
      const v = (await vRes.json()) as ScriptVersionItem[];
      setVersions(v);
      setSelectedVersion(created.id);
    } catch {
      setError('保存版本失败：请确认后端在线并允许写入。');
    } finally {
      setSaving(false);
    }
  };

  if (!scriptId) {
    return (
      <div className="pb-24">
        <h2 className="text-[18px] font-bold text-[#111111] tracking-wide mb-4">SCRIPT</h2>
        <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6">
          <div className="text-[14px] font-semibold text-[#111]">还没有脚本</div>
          <div className="text-[13px] text-[#666] mt-1">先去 Generate 生成一个脚本草稿，再回到这里编辑与版本管理。</div>
          <button
            onClick={() => navigate('/generate')}
            className="mt-4 px-4 py-2 bg-black text-white text-[13px] font-medium rounded-full hover:bg-[#333]"
          >
            去 Generate
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6 pb-24 -mx-8 -mt-8 pt-8 px-8 min-h-[calc(100vh-48px)]">
      <aside className={`${historyOpen ? 'w-[260px]' : 'w-0'} bg-white border-r border-[#E5E5E5] transition-all overflow-hidden shrink-0`}>
        <div className="p-4 border-b border-[#E5E5E5]">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#666666]">HISTORY</span>
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-black text-white text-[11px] font-medium rounded-full hover:bg-[#333]">
              <Plus size={12} /> New Script
            </button>
          </div>
        </div>

        <div className="p-3">
          <div className="mb-4">
            <button className="flex items-center gap-1 text-[12px] font-medium text-[#111111] mb-2">
              <ChevronDown size={14} /> Single Scripts
            </button>
            <div className="space-y-1 ml-1">
              {versions.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setSelectedVersion(v.id)}
                  className={`w-full text-left p-2.5 rounded-lg transition-all ${
                    selectedVersion === v.id ? 'bg-[#F5F5F5]' : 'hover:bg-[#FAFAFA]'
                  }`}
                >
                  <div className="text-[12px] font-medium text-[#111111]">{v.version_tag}</div>
                  <div className="text-[10px] text-[#999999] mt-0.5">{new Date(v.created_at).toLocaleString('zh-CN')}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <button className="flex items-center gap-1 text-[12px] font-medium text-[#111111] mb-2">
              <ChevronDown size={14} /> Project Scripts
            </button>
            <div className="space-y-1 ml-1">
              {versions.slice(0, 2).map((v) => (
                <button
                  key={v.id}
                  className="w-full text-left p-2.5 rounded-lg hover:bg-[#FAFAFA] transition-all"
                  onClick={() => setSelectedVersion(v.id)}
                >
                  <div className="text-[12px] font-medium text-[#111111]">{v.version_tag}</div>
                  <div className="text-[10px] text-[#999999] mt-0.5">{new Date(v.created_at).toLocaleString('zh-CN')}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-[28px] font-bold text-[#111111]">{script?.title || 'Script'}, {selectedVersion || 'latest'}</h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="px-2.5 py-0.5 bg-[#F5F5F5] rounded-full text-[11px] font-medium text-[#666666] uppercase tracking-wider">
                {loading ? 'LOADING' : 'DRAFT'}
              </span>
              <span className="text-[13px] text-[#666666]">Duration: {outputSpecs.duration || '15s'}</span>
              <span className="text-[13px] text-[#999999]">{outputSpecs.aspect_ratio || '9:16'}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => void saveNewVersion()}
              disabled={saving || !draftEdits}
              className="px-4 py-2 bg-black text-white text-[12px] font-medium rounded-full hover:bg-[#333] disabled:opacity-50"
            >
              {saving ? '保存中...' : '保存为新版本'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-white border border-[#E5E5E5] rounded-xl p-4 text-[13px] text-[#666]">{error}</div>
        )}

        <div className="flex gap-6">
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 mb-6">
              <h3 className="text-[14px] font-semibold text-[#111111] mb-3">Narrative Direction</h3>
              <textarea
                value={projectSummary.one_liner || ''}
                onChange={(e) =>
                  setDraftEdits((prev) => ({
                    ...(prev || {}),
                    project_summary: { ...(prev?.project_summary || {}), one_liner: e.target.value },
                  }))
                }
                placeholder="在这里编辑一句话叙事方向（one-liner）"
                className="w-full min-h-[80px] resize-none text-[13px] text-[#111111] leading-relaxed outline-none border border-[#E5E5E5] rounded-xl p-3 mb-4"
              />
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  <div className="w-6 h-6 rounded-full bg-[#E5E5E5] border-2 border-white" />
                  <div className="w-6 h-6 rounded-full bg-[#D4D4D4] border-2 border-white" />
                  <div className="w-6 h-6 rounded-full bg-[#CCCCCC] border-2 border-white" />
                </div>
                <span className="text-[11px] text-[#999999]">+3</span>
                <span className="text-[11px] text-[#999999]">Last edited 12 mins ago</span>
              </div>
            </div>

            {storyCandidates.length > 0 && (
              <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 mb-6">
                <h3 className="text-[14px] font-semibold text-[#111111] mb-3">剧情候选（AI 发散）</h3>
                <div className="grid grid-cols-3 gap-3">
                  {storyCandidates.slice(0, 3).map((c, idx) => (
                    <div key={`${c.title || 'story'}-${idx}`} className="rounded-xl border border-[#E8E8E8] bg-[#FAFAFA] p-3">
                      <div className="text-[12px] font-semibold text-[#111] mb-1">{c.title || `候选 ${idx + 1}`}</div>
                      <div className="text-[11px] text-[#555] leading-relaxed">{c.premise || c.why_fit || '可执行剧情方向'}</div>
                      {c.tone && <div className="mt-2 text-[10px] text-[#888] uppercase tracking-wider">{c.tone}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1 bg-[#F5F5F5] rounded-full p-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all ${
                    viewMode === 'table' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#666666]'
                  }`}
                >
                  <Table2 size={14} /> Table View
                </button>
                <button
                  onClick={() => setViewMode('storyboard')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium transition-all ${
                    viewMode === 'storyboard' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#666666]'
                  }`}
                >
                  <LayoutGrid size={14} /> Storyboard View
                </button>
              </div>
              <button className="flex items-center gap-1 px-3 py-2 bg-black text-white text-[12px] font-medium rounded-full hover:bg-[#333]">
                <Plus size={12} /> Add New Shot
              </button>
            </div>

            <div className="space-y-4">
              {sequences.slice(0, 12).map((seq, idx) => (
                <div key={`${seq.segment || idx}`} className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
                  <div className="flex">
                    <div className="w-16 bg-[#FAFAFA] flex items-start justify-center pt-4">
                      <span className="text-[36px] font-light text-[#E5E5E5]">{String(idx + 1).padStart(2, '0')}</span>
                    </div>

                    <div className="flex-1 p-4">
                      <div className="flex gap-4">
                        <div className="w-24 h-16 bg-[#E5E5E5] rounded-lg flex items-center justify-center shrink-0">
                          <Image size={20} className="text-[#CCCCCC]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[14px] font-semibold text-[#111111] mb-1">{seq.segment || `S${idx + 1}`}</h4>
                          <textarea
                            value={seq.visual || ''}
                            onChange={(e) =>
                              setDraftEdits((prev) => {
                                const next = JSON.parse(JSON.stringify(prev || {}));
                                next.sequences = next.sequences || [];
                                next.sequences[idx] = next.sequences[idx] || {};
                                next.sequences[idx].visual = e.target.value;
                                return next;
                              })
                            }
                            placeholder="画面描述"
                            className="w-full text-[12px] text-[#666666] outline-none border border-[#EAEAEA] rounded-lg p-2 resize-none min-h-[54px] mb-2"
                          />
                          <div className="flex gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666]">
                              {seq.purpose || 'PURPOSE'}
                            </span>
                            <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666]">
                              {seq.time_range || '—'}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 shrink-0">
                          <span className="px-2 py-0.5 bg-[#EEEEEE] rounded text-[10px] font-medium text-[#111111]">{seq.time_range || '—'}</span>
                          <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666] uppercase">{viewMode.toUpperCase()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-[180px] bg-[#FAFAFA] p-4 text-[11px]">
                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#999999] block mb-0.5">Motion</span>
                          <span className="text-[#111111]">{seq.camera_motion || '—'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#999999] block mb-0.5">Copy</span>
                          <textarea
                            value={seq.copy_or_voiceover || ''}
                            onChange={(e) =>
                              setDraftEdits((prev) => {
                                const next = JSON.parse(JSON.stringify(prev || {}));
                                next.sequences = next.sequences || [];
                                next.sequences[idx] = next.sequences[idx] || {};
                                next.sequences[idx].copy_or_voiceover = e.target.value;
                                return next;
                              })
                            }
                            placeholder="文案/旁白"
                            className="w-full text-[11px] text-[#111111] outline-none border border-[#EAEAEA] rounded-lg p-2 resize-none min-h-[60px]"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#999999] block mb-0.5">Transition</span>
                          <span className="text-[#111111]">{seq.transition || '—'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {!sequences.length && (
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 text-[13px] text-[#666]">暂无分镜数据。</div>
              )}
            </div>
          </div>

          <div className="w-[240px] shrink-0">
            <div className="bg-[#111111] rounded-xl p-5 text-white sticky top-20">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#888888] mb-4">Technical Specs</h4>
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#666666] block mb-1">Aspect Ratio</span>
                  <span className="text-[13px]">{outputSpecs.aspect_ratio || '9:16'}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#666666] block mb-1">Duration</span>
                  <span className="text-[13px]">{outputSpecs.duration || '15s'}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#666666] block mb-1">Atmosphere</span>
                  <span className="text-[13px]">{globalDirection.atmosphere || '—'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
