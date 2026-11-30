import { Loader2 } from 'lucide-react';

export function Loader({ fullScreen = false, label = 'Loading...' }) {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-8 py-7 shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="text-sm font-medium text-slate-600">{label}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2.5 py-12 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
