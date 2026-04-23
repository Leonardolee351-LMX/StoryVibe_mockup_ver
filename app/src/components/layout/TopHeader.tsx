import { HelpCircle } from 'lucide-react';

export default function TopHeader() {
  return (
    <header className="fixed top-0 left-16 right-0 h-12 bg-white/80 backdrop-blur-sm border-b border-[#E5E5E5] z-40 flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <span className="font-bold text-[15px] text-[#111111]">CANVAS AI</span>
        <span className="text-[#D4D4D4]">|</span>
        <span className="text-[13px] text-[#666666]">Workspace</span>
      </div>
      <div className="flex items-center gap-3">
        <button className="w-8 h-8 rounded-full flex items-center justify-center text-[#999999] hover:text-[#666666] hover:bg-[#F5F5F5] transition-all">
          <HelpCircle size={18} strokeWidth={1.5} />
        </button>
        <button className="px-4 py-1.5 bg-black text-white text-[13px] font-medium rounded-full hover:bg-[#333333] transition-colors">
          Upgrade
        </button>
      </div>
    </header>
  );
}
