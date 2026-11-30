import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  UserCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';
import { capitalizeWords } from '../../utils/helpers';
import { Badge, getRoleTone } from '../common/Badge';

const NAV_ITEMS_BY_ROLE = {
  [ROLES.ADMIN]: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/students', label: 'Manage Students', icon: GraduationCap },
    { to: '/admin/faculty', label: 'Manage Faculty', icon: Users },
    { to: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
    { to: '/admin/profile', label: 'My Profile', icon: UserCircle },
  ],
  [ROLES.FACULTY]: [
    { to: '/faculty', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/faculty/courses', label: 'Manage Courses', icon: BookOpen },
    { to: '/faculty/students', label: 'Manage Students', icon: UserCheck },
    { to: '/faculty/profile', label: 'My Profile', icon: UserCircle },
  ],
  [ROLES.STUDENT]: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/courses', label: 'Course Catalogue', icon: BookOpen },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle },
  ],
};

export function Sidebar({ role, user, isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const navItems = NAV_ITEMS_BY_ROLE[role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
    onClose?.();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              EduCore
            </span>
            <span className="ml-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              LMS
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Navigation
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 ${
                      isActive ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="mb-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          Logout
        </button>
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-xs font-semibold text-slate-800">
              {capitalizeWords(user?.name)}
            </p>
            <Badge tone={getRoleTone(role)}>{capitalizeWords(role)}</Badge>
          </div>
          <p className="mt-1 truncate text-xs text-slate-500">{user?.email}</p>
          {user?.department && (
            <p className="mt-0.5 truncate text-[11px] text-slate-400">
              {capitalizeWords(user.department)}
            </p>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
