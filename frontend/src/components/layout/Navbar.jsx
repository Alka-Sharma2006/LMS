import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import { capitalizeWords, getInitials } from '../../utils/helpers';
import { Badge, getRoleTone } from '../common/Badge';

const PORTAL_LABELS = {
  [ROLES.ADMIN]: 'Administration Console',
  [ROLES.FACULTY]: 'Faculty Portal',
  [ROLES.STUDENT]: 'Student Portal',
};

export function Navbar({ onMenuClick }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const profilePath =
    role === ROLES.ADMIN
      ? '/admin/profile'
      : role === ROLES.FACULTY
        ? '/faculty/profile'
        : '/student/profile';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold text-slate-800">
            {PORTAL_LABELS[role] || 'LMS Workspace'}
          </span>
          <Badge tone={getRoleTone(role)} className="hidden sm:inline-flex">
            {capitalizeWords(role)}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to={profilePath}
          className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors hover:bg-slate-100"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">
            {getInitials(user?.name)}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-slate-900">
              {capitalizeWords(user?.name)}
            </p>
            <p className="text-[11px] text-slate-500">{user?.email}</p>
          </div>
          <User className="h-4 w-4 text-slate-400 sm:hidden" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
