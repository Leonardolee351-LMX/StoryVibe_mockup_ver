import { Image, Video, Music, FileText } from 'lucide-react';

export default function EditPage() {
  return (
    <div className="pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-[18px] font-bold text-[#111111] tracking-wide">EDIT</h2>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 border border-[#E5E5E5] rounded-full text-[13px] text-[#666666] hover:bg-[#F5F5F5]">
            Save Project
          </button>
          <button className="px-4 py-2 bg-black text-white text-[13px] font-medium rounded-full hover:bg-[#333]">
            Export
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-4 mb-6 flex items-center gap-3">
        <button className="w-10 h-10 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5,3 19,12 5,21 5,3"/></svg>
        </button>
        <button className="w-10 h-10 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        </button>
        <div className="w-px h-8 bg-[#E5E5E5] mx-1" />
        <button className="w-10 h-10 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE]">
          <Image size={16} />
        </button>
        <button className="w-10 h-10 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE]">
          <Video size={16} />
        </button>
        <button className="w-10 h-10 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE]">
          <Music size={16} />
        </button>
        <button className="w-10 h-10 rounded-lg bg-[#F5F5F5] flex items-center justify-center text-[#666666] hover:bg-[#EEEEEE]">
          <FileText size={16} />
        </button>
        <div className="w-px h-8 bg-[#E5E5E5] mx-1" />
        <span className="text-[12px] text-[#999999]">00:00 / 00:15</span>
      </div>

      {/* Timeline Canvas */}
      <div className="bg-[#1A1A1A] rounded-xl aspect-[21/9] flex items-center justify-center mb-6">
        <div className="text-center">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#444" strokeWidth="1" className="mx-auto mb-3"><rect x="2" y="2" width="20" height="20" rx="2"/><path d="M2 12h20M12 2v20"/></svg>
          <p className="text-[14px] text-[#666666]">Video Preview Canvas</p>
          <p className="text-[11px] text-[#444444] mt-1">21:9 Wide Screen / 24fps Cinematic</p>
        </div>
      </div>

      {/* Timeline Tracks */}
      <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.08)] p-4">
        <div className="space-y-3">
          {/* Video Track */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[#666666] w-16 text-right">VIDEO</span>
            <div className="flex-1 h-10 bg-[#F5F5F5] rounded-lg relative overflow-hidden">
              <div className="absolute inset-y-1 left-1 right-1/2 bg-[#E5E5E5] rounded" />
              <div className="absolute top-1/2 left-1/2 w-px h-full bg-black/20 -translate-y-1/2" />
            </div>
          </div>
          {/* Audio Track */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[#666666] w-16 text-right">AUDIO</span>
            <div className="flex-1 h-8 bg-[#F5F5F5] rounded-lg relative overflow-hidden">
              <div className="absolute inset-y-1 left-1 right-1/3 bg-[#EEEEEE] rounded" />
            </div>
          </div>
          {/* Text Track */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[#666666] w-16 text-right">TEXT</span>
            <div className="flex-1 h-8 bg-[#F5F5F5] rounded-lg relative overflow-hidden">
              <div className="absolute inset-y-1 left-[20%] right-[40%] bg-[#EEEEEE] rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
