const TONES = {
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  slate: 'bg-slate-100 text-slate-700 ring-slate-600/20',
};

export function Badge({ children, tone = 'slate', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${TONES[tone] || TONES.slate} ${className}`}
    >
      {children}
    </span>
  );
}

export function getStatusTone(status) {
  switch ((status || '').toLowerCase()) {
    case 'active':
      return 'emerald';
    case 'inactive':
      return 'amber';
    case 'dropout':
      return 'rose';
    case 'passout':
      return 'blue';
    default:
      return 'slate';
  }
}

export function getRoleTone(role) {
  switch ((role || '').toLowerCase()) {
    case 'admin':
      return 'indigo';
    case 'faculty':
      return 'blue';
    case 'student':
      return 'emerald';
    default:
      return 'slate';
  }
}
