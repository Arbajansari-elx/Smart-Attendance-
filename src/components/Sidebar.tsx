import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Clock, FileText, LogOut, ClipboardList, Activity } from 'lucide-react';
import { useAppContext } from '@/store';
import { cn } from '@/lib/utils';

interface SidebarProps {
  className?: string;
  onLinkClick?: () => void;
}

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/attendance', icon: ClipboardList, label: 'Attendance' },
  { to: '/students', icon: Users, label: 'Students' },
  { to: '/history', icon: Clock, label: 'Attendance History' },
  { to: '/reports', icon: FileText, label: 'Reports' },
];

export function Sidebar({ className, onLinkClick }: SidebarProps) {
  const { logout, user } = useAppContext();

  return (
    <aside className={cn("flex flex-col h-full bg-black/80 backdrop-blur-xl text-white border-r border-red-900/30 shadow-[4px_0_24px_rgba(0,0,0,0.4)]", className)}>
      <div className="p-6 border-b border-red-900/30 hidden md:block">
        <div className="text-xs font-bold text-red-500 uppercase tracking-widest mb-1">Academic Session</div>
        <div className="font-semibold text-lg leading-tight text-white drop-shadow-md">CLASS ATTENDANCE</div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-6 px-3">
        <ul className="space-y-3">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                onClick={onLinkClick}
                className={({ isActive }) => cn(
                  "flex items-center px-4 py-3 text-sm font-bold transition-all rounded-lg border-[0.5px]",
                  isActive 
                    ? "bg-black/60 text-white border-red-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_4px_10px_rgba(0,0,0,0.5)] backdrop-blur-md" 
                    : "bg-transparent text-slate-400 border-red-900/40 hover:bg-white/5 hover:border-red-700 hover:text-slate-200"
                )}
              >
                {({ isActive }) => (
                  <>
                    <span className={cn("w-1.5 h-1.5 rounded-full mr-3 shadow-[0_0_5px_currentColor]", isActive ? "bg-red-500 text-red-500" : "bg-transparent border border-red-900/50")} />
                    <item.icon className={cn("h-4 w-4 mr-3", isActive ? "text-red-400" : "text-slate-500")} />
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-6 border-t border-red-900/30 bg-black/40">
        <div className="mb-4 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-md bg-gradient-to-br from-red-900/50 to-black border border-red-900/50 flex items-center justify-center font-bold text-white shrink-0 shadow-inner">
            CR
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate text-white">{user?.name || 'CR Account'}</p>
            <p className="text-xs text-red-400 truncate">{user?.email || 'Authorized CR'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-900/50 bg-black/60 px-3 py-2.5 text-xs font-bold tracking-widest uppercase text-slate-300 hover:text-white hover:border-red-500 hover:bg-white/5 transition-all shadow-sm"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
