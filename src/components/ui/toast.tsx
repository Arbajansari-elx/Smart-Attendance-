import React from 'react';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={cn(
      "fixed bottom-4 left-1/2 -translate-x-1/2 md:left-auto md:right-4 md:-translate-x-0 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-in slide-in-from-bottom-5 fade-in duration-300",
      {
        'bg-emerald-50 border-emerald-200 text-emerald-800': type === 'success',
        'bg-red-50 border-red-200 text-red-800': type === 'error',
        'bg-blue-50 border-blue-200 text-blue-800': type === 'info',
      }
    )}>
      {type === 'success' && <CheckCircle className="w-5 h-5 text-emerald-600" />}
      {type === 'error' && <AlertCircle className="w-5 h-5 text-red-600" />}
      {type === 'info' && <Info className="w-5 h-5 text-blue-600" />}
      <p className="text-sm font-medium whitespace-nowrap">{message}</p>
    </div>
  );
}
