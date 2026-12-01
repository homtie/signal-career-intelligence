import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Toast: React.FC = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-sage-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-lavender-400 shrink-0" />,
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-lg surface-popover text-ink-primary text-xs shadow-lg">
        {icons[toast.type]}
        <span className="font-medium">{toast.message}</span>
      </div>
    </div>
  );
};
