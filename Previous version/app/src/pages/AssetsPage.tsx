import { useState } from 'react';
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
} from 'lucide-react';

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

  const activeProjectData = MOCK_PROJECTS.find((p) => p.id === activeProject);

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
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5E5E5] rounded-lg text-[13px] text-[#666666] hover:bg-[#F5F5F5]">
            <Search size={14} /> Search
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5E5E5] rounded-lg text-[13px] text-[#666666] hover:bg-[#F5F5F5]">
            <Tag size={14} /> Category
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E5E5E5] rounded-lg text-[13px] text-[#666666] hover:bg-[#F5F5F5]">
            <Compass size={14} /> Exploration
          </button>
        </div>
      </div>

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
        <div className="mb-6 border-2 border-dashed border-[#D4D4D4] rounded-2xl p-16 text-center hover:border-[#999999] transition-all bg-[#FAFAFA]">
          <div className="w-16 h-16 rounded-2xl bg-[#F5F5F5] flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </div>
          <h3 className="text-[16px] font-medium text-[#111111] mb-1">Drag File into box to add</h3>
          <p className="text-[13px] text-[#666666] mb-4">Image / Video / Text</p>
          <p className="text-[11px] text-[#999999]">Support file include......</p>
        </div>
      )}

      {/* Asset Grid */}
      {!showUpload && (
        <div className="grid grid-cols-5 gap-4">
          {Array.from({ length: 20 }).map((_, i) => {
            const types = ['image', 'video', 'text', 'audio', 'tablet'] as const;
            const type = types[i % 5];
            const TypeIcon = typeIcons[type];
            return (
              <div
                key={i}
                className="aspect-square bg-[#E5E5E5] rounded-xl flex flex-col items-center justify-center group hover:bg-[#D4D4D4] transition-all cursor-pointer relative overflow-hidden"
              >
                <TypeIcon size={24} className="text-[#CCCCCC] group-hover:text-[#999999] transition-colors mb-1" />
                <span className="text-[10px] uppercase tracking-wider text-[#CCCCCC] group-hover:text-[#999999]">{type}</span>
                <button className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreHorizontal size={12} className="text-[#666666]" />
                </button>
              </div>
            );
          })}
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
