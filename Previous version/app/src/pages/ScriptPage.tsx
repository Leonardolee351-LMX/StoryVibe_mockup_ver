import { useState } from 'react';
import { MOCK_SCRIPT, MOCK_SCRIPT_VERSIONS, MOCK_CHAPTERS } from '@/lib/constants';
import { useScriptStore } from '@/stores/useScriptStore';
import {
  Plus,
  ChevronDown,
  Table2,
  LayoutGrid,
  Image,
} from 'lucide-react';

export default function ScriptPage() {
  const { historyOpen, selectedVersion } = useScriptStore();
  const script = MOCK_SCRIPT;
  const [viewMode, setViewMode] = useState<'table' | 'storyboard'>('table');

  return (
    <div className="flex gap-6 pb-24 -mx-8 -mt-8 pt-8 px-8 min-h-[calc(100vh-48px)]">
      {/* History Sidebar */}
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
          {/* Single Scripts */}
          <div className="mb-4">
            <button className="flex items-center gap-1 text-[12px] font-medium text-[#111111] mb-2">
              <ChevronDown size={14} /> Single Scripts
            </button>
            <div className="space-y-1 ml-1">
              {MOCK_SCRIPT_VERSIONS.map((v) => (
                <button
                  key={v.id}
                  className={`w-full text-left p-2.5 rounded-lg transition-all ${
                    selectedVersion === v.id ? 'bg-[#F5F5F5]' : 'hover:bg-[#FAFAFA]'
                  }`}
                >
                  <div className="text-[12px] font-medium text-[#111111]">{v.name}</div>
                  <div className="text-[10px] text-[#999999] mt-0.5">{v.updatedAt}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Project Scripts */}
          <div>
            <button className="flex items-center gap-1 text-[12px] font-medium text-[#111111] mb-2">
              <ChevronDown size={14} /> Project Scripts
            </button>
            <div className="space-y-1 ml-1">
              {MOCK_SCRIPT_VERSIONS.slice(0, 2).map((v) => (
                <button key={v.id} className="w-full text-left p-2.5 rounded-lg hover:bg-[#FAFAFA] transition-all">
                  <div className="text-[12px] font-medium text-[#111111]">{v.name}</div>
                  <div className="text-[10px] text-[#999999] mt-0.5">{v.updatedAt}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-[28px] font-bold text-[#111111]">{script.title}, {script.version}</h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="px-2.5 py-0.5 bg-[#F5F5F5] rounded-full text-[11px] font-medium text-[#666666] uppercase tracking-wider">
                {script.status}
              </span>
              <span className="text-[13px] text-[#666666]">Duration: {script.duration}</span>
              <span className="text-[13px] text-[#999999]">{script.version}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-[#666666]">Drafting</span>
            <span className="text-[13px] text-[#999999]">01:24</span>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Left Content */}
          <div className="flex-1 min-w-0">
            {/* Narrative Direction */}
            <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-6 mb-6">
              <h3 className="text-[14px] font-semibold text-[#111111] mb-3">Narrative Direction</h3>
              <p className="text-[13px] text-[#111111] leading-relaxed mb-4">
                &quot;A dreamlike passage through softened interior spaces, where each sequence feels like a fragment of memory unfolding in slow motion.&quot;
              </p>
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

            {/* View Toggle + Sequences */}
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

            {/* Sequences */}
            <div className="space-y-4">
              {MOCK_CHAPTERS[0].boards.slice(0, 3).map((board, idx) => (
                <div key={board.id} className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
                  <div className="flex">
                    {/* Sequence Number */}
                    <div className="w-16 bg-[#FAFAFA] flex items-start justify-center pt-4">
                      <span className="text-[36px] font-light text-[#E5E5E5]">0{idx + 1}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4">
                      <div className="flex gap-4">
                        <div className="w-24 h-16 bg-[#E5E5E5] rounded-lg flex items-center justify-center shrink-0">
                          <Image size={20} className="text-[#CCCCCC]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[14px] font-semibold text-[#111111] mb-1">{board.title}</h4>
                          <p className="text-[12px] text-[#666666] line-clamp-2 mb-2">{board.description}</p>
                          <div className="flex gap-1.5">
                            <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666] uppercase">
                              ESTABLISH SPACE
                            </span>
                            <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666] uppercase">
                              SLOW BUILD
                            </span>
                            <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666] uppercase">
                              EMOTIONAL PAUSE
                            </span>
                          </div>
                        </div>

                        {/* Status */}
                        <div className="flex flex-col gap-1 shrink-0">
                          <span className="px-2 py-0.5 bg-[#EEEEEE] rounded text-[10px] font-medium text-[#111111]">{board.duration}</span>
                          <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666] uppercase">{board.status}</span>
                          <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666] uppercase">{board.previewStatus}</span>
                        </div>
                      </div>
                    </div>

                    {/* Technical Intent */}
                    <div className="w-[180px] bg-[#FAFAFA] p-4 text-[11px]">
                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#999999] block mb-0.5">Motion</span>
                          <span className="text-[#111111]">Slow Dolly In</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#999999] block mb-0.5">Lighting</span>
                          <span className="text-[#111111]">Volumetric / High Contrast</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#999999] block mb-0.5">Lens</span>
                          <span className="text-[#111111]">Wide / Intimate</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-[#999999] block mb-0.5">Sound</span>
                          <span className="text-[#111111]">Low ambient hum</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Specs Panel */}
          <div className="w-[240px] shrink-0">
            <div className="bg-[#111111] rounded-xl p-5 text-white sticky top-20">
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#888888] mb-4">Technical Specs</h4>
              
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#666666] block mb-2">Primary Palette</span>
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#D4D4D4]" />
                    <div className="w-8 h-8 rounded-full bg-[#E8E8E8]" />
                    <div className="w-8 h-8 rounded-full bg-[#2A2A2A]" />
                    <div className="w-8 h-8 rounded-full bg-[#8B8B8B]" />
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#666666] block mb-1">Aspect Ratio</span>
                  <span className="text-[13px]">21:9 Wide Screen</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#666666] block mb-1">Frame Rate</span>
                  <span className="text-[13px]">24fps Cinematic</span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#666666] block mb-1">Render Mode</span>
                  <span className="text-[13px]">Dreamlike / Atmospheric</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
