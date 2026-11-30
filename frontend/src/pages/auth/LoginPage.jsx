import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  ShieldCheck,
  UserCheck,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { getDashboardPath } from '../../utils/permissions';
import { getErrorMessage } from '../../utils/helpers';
import { Button } from '../../components/common/Button';
import { FormField, inputClassName } from '../../components/forms/FormField';

export default function LoginPage() {
  const { login, isAuthenticated, role, isLoading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [portal, setPortal] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!isLoading && isAuthenticated && role) {
      const target = location.state?.from?.pathname || getDashboardPath(role);
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, isLoading, role, navigate, location.state]);

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const loggedInUser = await login({
        email: values.email.trim(),
        password: values.password,
        portal,
      });
      toast.success(`Welcome back, ${loggedInUser?.name || 'User'}!`);
      navigate(getDashboardPath(loggedInUser?.role), { replace: true });
    } catch (error) {
      const message = getErrorMessage(error, 'Invalid email or password.');
      setServerError(message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in to EduCore LMS
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Access your academic dashboard, courses, and records
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {/* Role Portal Selector matching backend's /login and /faculty-login */}
          <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setPortal('student');
                setServerError('');
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                portal === 'student'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              Student
            </button>
            <button
              type="button"
              onClick={() => {
                setPortal('faculty');
                setServerError('');
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                portal === 'faculty'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Faculty
            </button>
            <button
              type="button"
              onClick={() => {
                setPortal('admin');
                setServerError('');
              }}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all ${
                portal === 'admin'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <KeyRound className="h-4 w-4" />
              Admin
            </button>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField label="Email Address" name="email" error={errors.email} required>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder={
                  portal === 'student' ? 'student@university.edu' : 'faculty@university.edu'
                }
                className={inputClassName(Boolean(errors.email))}
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Please enter a valid email address',
                  },
                })}
              />
            </FormField>

            <FormField label="Password" name="password" error={errors.password} required>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`${inputClassName(Boolean(errors.password))} pr-10`}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 8,
                      message: 'Password must be at least 8 characters long',
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </FormField>

            <Button
              type="submit"
              isLoading={isSubmitting}
              className="mt-2 w-full py-2.5"
            >
              {portal === 'student'
                ? 'Sign in as Student'
                : portal === 'faculty'
                  ? 'Sign in as Faculty'
                  : 'Sign in as Admin'}
            </Button>
          </form>

        </div>
      </div>
    </div>
  );
}
