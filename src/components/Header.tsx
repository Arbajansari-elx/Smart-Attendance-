import React from 'react';
import { UserCircle2, Menu } from 'lucide-react';
import { useAppContext } from '@/store';

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user } = useAppContext();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b-4 border-orange-500 bg-[#0f172a] px-4 md:px-8 shadow-md">
      <div className="flex items-center gap-3">
        <button 
          onClick={onMenuClick}
          className="md:hidden text-white hover:text-orange-400 focus:outline-none transition-colors"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div className="flex flex-col">
          <h1 className="text-sm sm:text-base font-bold text-white uppercase tracking-widest drop-shadow-sm">Class Attendance System</h1>
          <p className="text-[10px] sm:text-xs text-orange-400 font-bold uppercase mt-0.5 tracking-wider">Department of Electronics Engineering</p>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <div className="hidden sm:block bg-white/10 text-orange-300 text-[10px] font-bold px-3 py-1 rounded border border-white/20 tracking-widest backdrop-blur-sm">
          CR PANEL v2.0
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-orange-500 overflow-hidden flex items-center justify-center shadow-inner">
          <UserCircle2 className="h-5 w-5 text-white" />
        </div>
      </div>
    </header>
  );
}
