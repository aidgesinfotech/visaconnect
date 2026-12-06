import React from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import { useDemo } from '../context/DemoContext';

export default function ToastBanner() {
  const { toast, setToast } = useDemo();
  if (!toast) return null;

  return (
    <div className="fixed bottom-24 left-4 right-4 z-50 sm:left-auto sm:right-5 sm:max-w-sm md:bottom-5">
      <div
        className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl ring-1 ${
          toast.type === 'info'
            ? 'bg-slate-900 text-white ring-slate-700'
            : 'bg-emerald-950 text-emerald-50 ring-emerald-500/40'
        }`}
      >
        {toast.type === 'info' ? (
          <Info className="h-4 w-4 shrink-0 text-amber-400" />
        ) : (
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        )}
        <span className="flex-1">{toast.message}</span>
        <button
          onClick={() => setToast(null)}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
