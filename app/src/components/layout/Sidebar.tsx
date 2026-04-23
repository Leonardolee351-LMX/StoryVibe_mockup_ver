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
import { NavLink } from 'react-router-dom';

const iconMap: Record<string, React.ElementType> = {
  Home,
  Sparkles,
  FileText,
  Pencil,
  Folder,
  Users,
};

export default function Sidebar() {
  const navItems = [
    { id: 'home', icon: 'Home', label: 'Home', path: '/' },
    { id: 'generate', icon: 'Sparkles', label: 'Generate', path: '/generate' },
    { id: 'script', icon: 'FileText', label: 'Script', path: '/script' },
    { id: 'edit', icon: 'Pencil', label: 'Edit', path: '/edit' },
    { id: 'assets', icon: 'Folder', label: 'Assets', path: '/assets' },
    { id: 'community', icon: 'Users', label: 'Community', path: '/community' },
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
          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) =>
                `w-12 h-12 rounded-lg flex items-center justify-center transition-all ${
                  isActive
                    ? 'bg-[#EEEEEE] text-[#111111]'
                    : 'text-[#999999] hover:text-[#666666] hover:bg-[#EEEEEE]/50'
                }`
              }
              title={item.label}
            >
              {({ isActive }) => <IconComp size={22} strokeWidth={isActive ? 2 : 1.5} />}
            </NavLink>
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
