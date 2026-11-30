import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCourses } from '../../hooks/useCourses';
import {
  capitalizeWords,
  getErrorMessage,
  normalizeString,
} from '../../utils/helpers';
import { Button } from '../../components/common/Button';
import { Card, PageHeader, StatCard } from '../../components/common/Card';
import { CourseMiniTile } from '../../components/common/CourseCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Skeleton } from '../../components/common/Skeleton';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const coursesQuery = useCourses();

  const courses = coursesQuery.data ?? [];

  const isLoading = coursesQuery.isLoading;
  const hasError = coursesQuery.isError;

  const myCourses = useMemo(() => {
    const myDept = normalizeString(user?.department);
    const mySem = String(user?.semester ?? '');
    return courses.filter(
      (c) =>
        normalizeString(c.department) === myDept &&
        String(c.semester ?? '') === mySem
    );
  }, [courses, user?.department, user?.semester]);

  if (hasError) {
    return (
      <ErrorState
        title="Unable to load student dashboard"
        message={getErrorMessage(coursesQuery.error)}
        onRetry={coursesQuery.refetch}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${capitalizeWords(user?.name)}`}
        description={`Enrollment: ${user?.enrollementNumber || '—'} • ${capitalizeWords(user?.department)} • Semester ${user?.semester || '—'}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/student/courses">
              <Button variant="secondary" size="sm">
                Explore Courses
              </Button>
            </Link>
            <Link to="/student/profile">
              <Button size="sm">Edit Profile</Button>
            </Link>
          </div>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Program Courses"
            value={myCourses.length}
            subtitle={`Department • Semester ${user?.semester || '—'}`}
            icon={BookOpen}
            accent="indigo"
          />
          <StatCard
            title="Department"
            value={capitalizeWords(user?.department)}
            subtitle="Registered program"
            icon={Building2}
            accent="blue"
          />
          <StatCard
            title="Academic Term"
            value={`Semester ${user?.semester || '—'}`}
            subtitle="Current enrollment"
            icon={GraduationCap}
            accent="emerald"
          />
          <StatCard
            title="Account Status"
            value={capitalizeWords(user?.status || 'Active')}
            subtitle="Academic standing"
            icon={CheckCircle2}
            accent="amber"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Department Semester Courses
              </h2>
              <p className="text-xs text-slate-500">
                {capitalizeWords(user?.department)} • Semester {user?.semester}
              </p>
            </div>
            <Link
              to="/student/courses"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : myCourses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No department semester courses"
              description="No courses are currently listed for your department and semester."
            />
          ) : (
            <div className="space-y-2.5">
              {myCourses.map((course) => (
                <CourseMiniTile
                  key={course._id}
                  course={course}
                  onClick={(c) => navigate(`/student/courses/${c._id}`)}
                />
              ))}
            </div>
          )}
        </Card>

      </div>
    </div>
  );
}
