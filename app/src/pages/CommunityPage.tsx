import { useState } from 'react';
import { MOCK_COMMUNITY_ITEMS, MOCK_CHAPTERS, CATEGORY_TABS } from '@/lib/constants';
import { useAppStore } from '@/stores/useAppStore';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  ChevronDown,
  X,
  BookmarkPlus,
  Play,
  Plus,
  Pencil,
  Trash2,
  Table2,
  LayoutGrid,
  Image,
  Tag,
} from 'lucide-react';

/* ─── Filter Panel ─── */
function FilterPanel({ onClose }: { onClose: () => void }) {
  const [contentType] = useState('short-film');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    content: true,
    usecase: false,
    style: false,
    subject: false,
    duration: false,
    sort: false,
  });

  const toggle = (key: string) => setExpanded((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="w-[240px] bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-4 shrink-0">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[13px] font-semibold text-[#111111]">Filter</span>
        <button onClick={onClose} className="w-6 h-6 rounded-full hover:bg-[#F5F5F5] flex items-center justify-center">
          <X size={14} />
        </button>
      </div>

      {/* Content Type */}
      <div className="mb-3">
        <button onClick={() => toggle('content')} className="flex items-center gap-1 text-[12px] font-medium text-[#111111] mb-2 w-full">
          <ChevronDown size={14} className={`transition-transform ${expanded.content ? '' : '-rotate-90'}`} /> Content Type
        </button>
        {expanded.content && (
          <div className="space-y-1.5 ml-1">
            {['Short Film', 'Product Spot', 'Moodboard', 'Visual Concept', 'Story Frame'].map((t) => (
              <label key={t} className="flex items-center gap-2 cursor-pointer">
                <div className={`w-4 h-4 rounded-full border-2 ${contentType === t.toLowerCase().replace(' ', '-') ? 'border-black bg-black' : 'border-[#D4D4D4]'}`} />
                <span className="text-[12px] text-[#111111]">{t}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {['Use Case', 'Visual Style', 'Subject', 'Duration', 'Sort'].map((section) => (
        <div key={section} className="mb-3 border-t border-[#F5F5F5] pt-3">
          <button onClick={() => toggle(section.toLowerCase())} className="flex items-center gap-1 text-[12px] font-medium text-[#111111] mb-1 w-full">
            <ChevronDown size={14} className={`transition-transform ${expanded[section.toLowerCase()] ? '' : '-rotate-90'}`} /> {section}
          </button>
          {expanded[section.toLowerCase()] && (
            <div className="ml-1 space-y-1">
              <span className="text-[11px] text-[#999999]">Options...</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Video Detail Panel ─── */
function VideoDetail({ item, onClose }: { item: typeof MOCK_COMMUNITY_ITEMS[0]; onClose: () => void }) {
  const navigate = useNavigate();
  const { setPendingChat } = useAppStore();

  const useForScript = () => {
    setPendingChat({
      id: `community-${item.id}-${Date.now()}`,
      text: `我想参考社区模板：${item.title}\n\n${item.description}\n\n请先做意图分析，然后用 UI 追问补齐信息，最后输出可编辑脚本草稿。`,
      assets: [],
      origin: 'home',
      quickMode: 'guided',
    });
    onClose();
    navigate('/generate');
  };

  const useAsReference = () => {
    setPendingChat({
      id: `community-ref-${item.id}-${Date.now()}`,
      text: `把 ${item.title} 当作风格/叙事参考。请总结它的视觉与叙事特点，并给我一个可复用的风格提示词模板。`,
      assets: [],
      origin: 'home',
      quickMode: 'direct',
    });
    onClose();
    navigate('/generate');
  };

  return (
    <div className="fixed inset-0 z-[100]" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20" />
      <div 
        className="absolute right-0 top-0 h-full w-[420px] bg-white shadow-[0_8px_40px_rgba(0,0,0,0.15)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Video Player Area */}
        <div className="aspect-video bg-[#1A1A1A] relative flex items-center justify-center">
          <button onClick={onClose} className="absolute top-4 left-4 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-all z-10">
            <X size={16} />
          </button>
          <div className="w-12 h-12 rounded-full border-2 border-white/40 flex items-center justify-center">
            <Play size={20} className="text-white ml-0.5" />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Creator */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#E5E5E5] flex items-center justify-center">
                <span className="text-[14px] font-medium text-[#666666]">{item.creator[0]}</span>
              </div>
              <div>
                <div className="text-[14px] font-semibold text-[#111111]">{item.creator}</div>
                <div className="text-[11px] text-[#999999]">C-AIGC</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 border border-[#E5E5E5] rounded-full text-[11px] font-medium text-[#666666] hover:bg-[#F5F5F5]">
                + Follow
              </button>
              <button className="flex items-center gap-1 text-[12px] text-[#666666]">
                <Heart size={14} /> 42
              </button>
              <button className="w-8 h-8 rounded-full hover:bg-[#F5F5F5] flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
              </button>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-[20px] font-bold text-[#111111] mb-2">{item.title}</h2>
          <p className="text-[13px] text-[#666666] leading-relaxed mb-4">{item.description}</p>

          {/* Meta */}
          <div className="flex items-center gap-3 mb-6 text-[11px] text-[#999999]">
            <span>2026-03-26</span>
            <span>|</span>
            <span>AI-generated content</span>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mb-8">
            <button
              onClick={useAsReference}
              className="flex-1 py-2.5 bg-black text-white text-[13px] font-medium rounded-full hover:bg-[#333]"
            >
              Use as Reference
            </button>
            <button
              onClick={useForScript}
              className="flex-1 py-2.5 border border-[#E5E5E5] text-[13px] text-[#666666] rounded-full hover:bg-[#F5F5F5]"
            >
              Use for Script
            </button>
            <button className="w-10 h-10 border border-[#E5E5E5] rounded-full flex items-center justify-center text-[#666666] hover:bg-[#F5F5F5]">
              <BookmarkPlus size={16} />
            </button>
          </div>

          {/* Why it works */}
          <div className="mb-6">
            <h4 className="text-[13px] font-semibold text-[#111111] mb-2">Why it works</h4>
            <p className="text-[12px] text-[#666666] leading-relaxed">
              The first view is purely visual. Once opened, it reveals a world of imagination and creativity that resonates deeply.
            </p>
          </div>

          {/* Best used for */}
          <div>
            <h4 className="text-[13px] font-semibold text-[#111111] mb-2">Best used for</h4>
            <p className="text-[12px] text-[#666666] leading-relaxed">
              Mood-led concepting, premium product prompts, and atmospheric storytelling with strong visual identity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Community Feed ─── */
function CommunityFeed() {
  const [activeTab, setActiveTab] = useState('All');
  const [showFilter, setShowFilter] = useState(true);
  const [selectedItem, setSelectedItem] = useState<typeof MOCK_COMMUNITY_ITEMS[0] | null>(null);

  return (
    <div className="flex gap-6">
      {showFilter && <FilterPanel onClose={() => setShowFilter(false)} />}

      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-[28px] font-bold text-[#111111]">Community Inspirations</h1>
          <p className="text-[13px] text-[#666666] mt-1">
            Community uses deeper taxonomy and filters than the homepage preview feed.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2 flex-wrap">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                  activeTab === tab ? 'bg-black text-white' : 'bg-[#F5F5F5] text-[#666666] hover:bg-[#EEEEEE]'
                }`}
              >
                {tab}
              </button>
            ))}
            <span className="text-[12px] text-[#999999] ml-2">{MOCK_COMMUNITY_ITEMS.length} templates</span>
          </div>
          <button 
            onClick={() => setShowFilter(!showFilter)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E5E5E5] text-[13px] text-[#666666] hover:bg-[#F5F5F5]"
          >
            <Tag size={14} /> Filter
          </button>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-3 gap-4">
          {MOCK_COMMUNITY_ITEMS.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden cursor-pointer hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-all"
            >
              {/* Preview */}
              <div className="aspect-[4/3] bg-[#E5E5E5] relative">
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center">
                      <span className="text-[10px] font-medium">{item.creator[0]}</span>
                    </div>
                    <span className="text-[11px] text-white font-medium drop-shadow">{item.creator}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-[11px] text-white drop-shadow">
                      <Heart size={12} /> {item.likes.toLocaleString()}
                    </span>
                    <span className="text-[11px] text-white drop-shadow">{item.duration}</span>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="text-[14px] font-semibold text-[#111111] mb-1">{item.title}</h3>
                <p className="text-[12px] text-[#666666] mb-2">{item.creator} AI</p>
                <p className="text-[11px] text-[#999999] line-clamp-2">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center mt-8">
          <button className="px-6 py-2.5 border border-[#E5E5E5] rounded-full text-[13px] text-[#666666] hover:bg-[#F5F5F5] transition-all">
            Load More Templates
          </button>
        </div>
      </div>

      {/* Video Detail Modal */}
      {selectedItem && <VideoDetail item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </div>
  );
}

/* ─── Chapter View (Project Detail) ─── */
function ChapterView() {
  const [viewMode, setViewMode] = useState<'table' | 'storyboard'>('storyboard');
  const chapters = MOCK_CHAPTERS;

  return (
    <div>
      {/* Project Header */}
      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-[#111111] mb-2">Dreamcore Adventure</h1>
        <p className="text-[14px] text-[#666666] mb-4">This is the story about a lone figure who fell into the digital world, searching for an exit through layers of memory and light.</p>
        <div className="flex items-center gap-3">
          <button className="w-9 h-9 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666]">
            <Image size={16} />
          </button>
          <button className="w-9 h-9 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666]">
            <Play size={16} />
          </button>
          <button className="px-4 py-2 bg-black text-white text-[13px] font-medium rounded-full hover:bg-[#333]">
            Go to Detail
          </button>
          <button className="px-4 py-2 border border-[#E5E5E5] text-[13px] text-[#666666] rounded-full hover:bg-[#F5F5F5]">
            Generate Video
          </button>
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex items-center justify-between mb-6">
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
        <button className="text-[13px] text-[#666666] flex items-center gap-1">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18"/><path d="M8 6v12M16 6v12"/></svg>
          Display Options
        </button>
      </div>

      {/* Chapters */}
      <div className="space-y-8">
        {chapters.map((chapter) => (
          <div key={chapter.id}>
            {/* Chapter Header */}
            <div className="flex items-center justify-between bg-[#F5F5F5] rounded-lg px-4 py-3 mb-4">
              <div className="flex items-center gap-4">
                <span className="text-[14px] font-semibold text-[#111111]">{chapter.title}</span>
                <span className="text-[12px] text-[#666666]">{chapter.duration}</span>
                <span className="text-[12px] text-[#666666]">{chapter.boardCount} Boards</span>
                <span className="text-[12px] text-[#999999]">{chapter.description}</span>
              </div>
              <div className="flex items-center gap-1">
                <button className="w-7 h-7 rounded hover:bg-[#E5E5E5] flex items-center justify-center text-[#666666]">
                  <Plus size={14} />
                </button>
                <button className="w-7 h-7 rounded hover:bg-[#E5E5E5] flex items-center justify-center text-[#666666]">
                  <Pencil size={12} />
                </button>
                <button className="w-7 h-7 rounded hover:bg-[#E5E5E5] flex items-center justify-center text-[#666666]">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>

            {/* Boards Grid */}
            <div className="grid grid-cols-3 gap-4">
              {chapter.boards.map((board) => (
                <div key={board.id} className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
                  {/* Preview */}
                  <div className="aspect-video bg-[#E5E5E5] relative flex items-center justify-center">
                    <Image size={24} className="text-[#CCCCCC]" />
                  </div>

                  {/* Info */}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[12px] font-semibold text-[#111111]">{board.number}-{board.title}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      <span className="px-2 py-0.5 bg-[#F5F5F5] rounded text-[10px] font-medium text-[#666666]">{board.duration}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        board.status === 'DRAFT' ? 'bg-[#F5F5F5] text-[#666666]' :
                        board.status === 'IN PROGRESS' ? 'bg-[#FFF3E0] text-[#E65100]' :
                        'bg-[#E8F5E9] text-[#2E7D32]'
                      }`}>
                        {board.status}
                      </span>
                      <span className="px-2 py-0.5 bg-[#EEEEEE] rounded text-[10px] font-medium text-[#111111]">
                        {board.previewStatus}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#999999] line-clamp-2">{board.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Main Community Page ─── */
export default function CommunityPage() {
  const [view] = useState<'feed' | 'project'>('feed');

  return (
    <div className="pb-24">
      {view === 'feed' ? <CommunityFeed /> : <ChapterView />}
    </div>
  );
}
