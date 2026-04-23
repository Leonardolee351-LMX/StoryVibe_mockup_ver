import { useAppStore } from '@/stores/useAppStore';
import {
  Home,
  Sparkles,
  FileText,
  Pencil,
  Folder,
  Users,
  Bell,
  Settings,
  CircleUser,
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  Home,
  Sparkles,
  FileText,
  Pencil,
  Folder,
  Users,
};

export default function Sidebar() {
  const { activeNav, setActiveNav } = useAppStore();

  const navItems = [
    { id: 'home', icon: 'Home', label: 'Home' },
    { id: 'generate', icon: 'Sparkles', label: 'Generate' },
    { id: 'script', icon: 'FileText', label: 'Script' },
    { id: 'edit', icon: 'Pencil', label: 'Edit' },
    { id: 'assets', icon: 'Folder', label: 'Assets' },
    { id: 'community', icon: 'Users', label: 'Community' },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-16 bg-[#F5F5F5] border-r border-[#E5E5E5] z-50 flex flex-col items-center py-4">
      {/* Logo */}
      <div className="mb-6 flex items-center justify-center w-10 h-10 rounded-lg bg-black">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="2" width="20" height="20" rx="2" />
          <polygon points="10,8 16,12 10,16" fill="white" />
        </svg>
      </div>

      {/* Main Nav */}
      <nav className="flex-1 flex flex-col items-center gap-1">
        {navItems.map((item) => {
          const IconComp = iconMap[item.icon];
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveNav(item.id)}
              className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all ${
                isActive
                  ? 'bg-[#EEEEEE] text-[#111111]'
                  : 'text-[#999999] hover:text-[#666666] hover:bg-[#EEEEEE]/50'
              }`}
              title={item.label}
            >
              <IconComp size={22} strokeWidth={isActive ? 2 : 1.5} />
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="flex flex-col items-center gap-1 mt-auto">
        <button className="w-12 h-12 rounded-lg flex items-center justify-center text-[#999999] hover:text-[#666666] hover:bg-[#EEEEEE]/50 transition-all" title="Notifications">
          <Bell size={20} strokeWidth={1.5} />
        </button>
        <button className="w-12 h-12 rounded-lg flex items-center justify-center text-[#999999] hover:text-[#666666] hover:bg-[#EEEEEE]/50 transition-all" title="Settings">
          <Settings size={20} strokeWidth={1.5} />
        </button>
        <button className="w-10 h-10 rounded-full bg-[#E5E5E5] flex items-center justify-center mt-1" title="Profile">
          <CircleUser size={20} strokeWidth={1.5} className="text-[#666666]" />
        </button>
      </div>
    </aside>
  );
}
