import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/permissions';
import { Button } from '../../components/common/Button';

export default function NotFoundPage() {
  const { isAuthenticated, role } = useAuth();
  const target = isAuthenticated ? getDashboardPath(role) : '/login';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <FileQuestion className="h-6 w-6" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
          404 Error
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">Page Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6">
          <Link to={target}>
            <Button>{isAuthenticated ? 'Go to Dashboard' : 'Go to Login'}</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
