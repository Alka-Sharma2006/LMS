import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCourses } from '../../hooks/useCourses';
import { useStudents } from '../../hooks/useStudents';
import {
  capitalizeWords,
  getErrorMessage,
  normalizeString,
} from '../../utils/helpers';
import { Badge, getStatusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card, PageHeader, StatCard } from '../../components/common/Card';
import { CourseMiniTile } from '../../components/common/CourseCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Skeleton } from '../../components/common/Skeleton';

export default function FacultyDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const coursesQuery = useCourses();
  const studentsQuery = useStudents();

  const courses = coursesQuery.data ?? [];
  const students = studentsQuery.data ?? [];

  const isLoading = coursesQuery.isLoading || studentsQuery.isLoading;
  const hasError = coursesQuery.isError && studentsQuery.isError;

  const { myCourses, myStudents, activeStudentsCount } = useMemo(() => {
    const myDept = normalizeString(user?.department);
    const deptCourses = courses.filter(
      (c) => normalizeString(c.department) === myDept
    );
    const deptStudents = students.filter(
      (s) => normalizeString(s.department) === myDept
    );
    const activeCount = deptStudents.filter(
      (s) => (s.status || 'Active').toLowerCase() === 'active'
    ).length;

    return {
      myCourses: deptCourses,
      myStudents: deptStudents,
      activeStudentsCount: activeCount,
    };
  }, [courses, students, user?.department]);

  if (hasError) {
    return (
      <ErrorState
        title="Unable to load faculty dashboard"
        message={getErrorMessage(coursesQuery.error)}
        onRetry={() => {
          coursesQuery.refetch();
          studentsQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${capitalizeWords(user?.name)}`}
        description={`${capitalizeWords(user?.department)} Department • Employee ID: ${String(user?.employeeId || '').toUpperCase()}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/faculty/courses">
              <Button variant="secondary" size="sm">
                My Courses
              </Button>
            </Link>
            <Link to="/faculty/students">
              <Button size="sm">Student Records</Button>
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
            title="My Courses"
            value={myCourses.length}
            subtitle={`In ${capitalizeWords(user?.department)}`}
            icon={BookOpen}
            accent="indigo"
          />
          <StatCard
            title="Department Students"
            value={myStudents.length}
            subtitle={`${activeStudentsCount} active students`}
            icon={GraduationCap}
            accent="blue"
          />
          <StatCard
            title="Specialization"
            value={capitalizeWords(user?.specialization)}
            subtitle="Primary academic focus"
            icon={Award}
            accent="emerald"
          />
          <StatCard
            title="Experience"
            value={`${user?.experience ?? 0} yrs`}
            subtitle="Teaching & research"
            icon={Briefcase}
            accent="amber"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Department Courses
              </h2>
              <p className="text-xs text-slate-500">
                Courses assigned to {capitalizeWords(user?.department)}
              </p>
            </div>
            <Link
              to="/faculty/courses"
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
              title="No department courses"
              description="No courses are currently listed under your department."
            />
          ) : (
            <div className="space-y-2.5">
              {myCourses.slice(0, 5).map((course) => (
                <CourseMiniTile
                  key={course._id}
                  course={course}
                  onClick={(c) => navigate(`/faculty/courses/${c._id}`)}
                />
              ))}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Department Students
              </h2>
              <p className="text-xs text-slate-500">
                Students enrolled in {capitalizeWords(user?.department)}
              </p>
            </div>
            <Link
              to="/faculty/students"
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
            >
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : myStudents.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={GraduationCap}
                title="No department students"
                description="No students are currently registered in your department."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {myStudents.slice(0, 5).map((student) => (
                <Link
                  key={student._id}
                  to={`/faculty/students/${student._id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {capitalizeWords(student.name)}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {student.enrollementNumber} • Semester {student.semester}
                    </p>
                  </div>
                  <Badge tone={getStatusTone(student.status)}>
                    {capitalizeWords(student.status || 'Active')}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
