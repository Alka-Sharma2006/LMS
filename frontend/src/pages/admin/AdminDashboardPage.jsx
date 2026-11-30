import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  GraduationCap,
  Users,
} from 'lucide-react';
import { useStudents } from '../../hooks/useStudents';
import { useFacultyList } from '../../hooks/useFaculty';
import { useCourses } from '../../hooks/useCourses';
import { useAuth } from '../../hooks/useAuth';
import {
  capitalizeWords,
  formatDate,
  getErrorMessage,
  normalizeString,
} from '../../utils/helpers';
import { Card, PageHeader, StatCard } from '../../components/common/Card';
import { Badge, getStatusTone } from '../../components/common/Badge';
import { Skeleton } from '../../components/common/Skeleton';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { Button } from '../../components/common/Button';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const studentsQuery = useStudents();
  const facultyQuery = useFacultyList();
  const coursesQuery = useCourses();

  const students = studentsQuery.data ?? [];
  const faculty = facultyQuery.data ?? [];
  const courses = coursesQuery.data ?? [];

  const isLoading =
    studentsQuery.isLoading || facultyQuery.isLoading || coursesQuery.isLoading;
  const hasError =
    studentsQuery.isError || facultyQuery.isError || coursesQuery.isError;

  const stats = useMemo(() => {
    const departments = new Map();
    const getDepartment = (value) => {
      const key = normalizeString(value);
      if (!key) return null;
      if (!departments.has(key)) {
        departments.set(key, {
          key,
          name: capitalizeWords(value),
          students: 0,
          faculty: 0,
          courses: 0,
        });
      }
      return departments.get(key);
    };

    students.forEach((student) => {
      const department = getDepartment(student.department);
      if (department) department.students += 1;
    });
    faculty.forEach((member) => {
      if (member.role !== 'faculty') return;
      const department = getDepartment(member.department);
      if (department) department.faculty += 1;
    });
    courses.forEach((course) => {
      const department = getDepartment(course.department);
      if (department) department.courses += 1;
    });

    const activeStudents = students.filter(
      (s) => (s.status || 'Active').toLowerCase() === 'active'
    ).length;

    const recentStudents = [...students]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);

    const recentCourses = [...courses]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);

    return {
      totalStudents: students.length,
      activeStudents,
      totalFaculty: faculty.filter((member) => member.role === 'faculty').length,
      totalCourses: courses.length,
      departments: Array.from(departments.values()).sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
      totalDepartments: departments.size,
      recentStudents,
      recentCourses,
    };
  }, [students, faculty, courses]);

  if (hasError) {
    return (
      <ErrorState
        title="Unable to load dashboard overview"
        message={getErrorMessage(
          studentsQuery.error || facultyQuery.error || coursesQuery.error
        )}
        onRetry={() => {
          studentsQuery.refetch();
          facultyQuery.refetch();
          coursesQuery.refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${capitalizeWords(user?.name)}`}
        description="Institution-wide overview of students, faculty members, and academic courses."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/students">
              <Button variant="secondary" size="sm">
                Manage Students
              </Button>
            </Link>
            <Link to="/admin/courses">
              <Button size="sm">Manage Courses</Button>
            </Link>
            <Link
              to="/admin/faculty"
              state={{ openCreateFaculty: true }}
            >
              <Button variant="secondary" size="sm">Create Faculty</Button>
            </Link>
          </div>
        }
      />

      {/* Metrics Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            subtitle={`${stats.activeStudents} active students`}
            icon={GraduationCap}
            accent="indigo"
          />
          <StatCard
            title="Faculty & Staff"
            value={stats.totalFaculty}
            subtitle="Registered faculty members"
            icon={Users}
            accent="blue"
          />
          <StatCard
            title="Total Courses"
            value={stats.totalCourses}
            subtitle="Across semesters 1–8"
            icon={BookOpen}
            accent="emerald"
          />
          <StatCard
            title="Departments"
            value={stats.totalDepartments}
            subtitle="Across students, faculty, and courses"
            icon={Building2}
            accent="amber"
          />
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Department Statistics
            </h2>
            <p className="text-xs text-slate-500">
              Live totals from student, faculty, and course records
            </p>
          </div>
          <Badge tone="indigo">{stats.departments.length} Departments</Badge>
        </div>
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-10" />
            ))}
          </div>
        ) : stats.departments.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={Building2}
              title="No department records"
              description="Department statistics will appear when academic records are added."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3 text-right">Students</th>
                  <th className="px-5 py-3 text-right">Faculty</th>
                  <th className="px-5 py-3 text-right">Courses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {stats.departments.map((department) => (
                  <tr key={department.key}>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {department.name}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-700">
                      {department.students}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-700">
                      {department.faculty}
                    </td>
                    <td className="px-5 py-3 text-right text-slate-700">
                      {department.courses}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Quick Management Links */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/admin/students"
          className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
              Student Management
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add, edit, view, and manage student records
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
        </Link>

        <Link
          to="/admin/faculty"
          className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
              Faculty Management
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Onboard faculty members and manage profiles
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
        </Link>

        <Link
          to="/admin/courses"
          className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-indigo-200 hover:shadow-sm"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
              Course Catalog
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Create, organize, and inspect curriculum courses
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
        </Link>
      </div>

      {/* Recent Records */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Recently Added Students
            </h2>
            <Link
              to="/admin/students"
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
          ) : stats.recentStudents.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={GraduationCap}
                title="No students yet"
                description="Add your first student to see activity here."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentStudents.map((st) => (
                <Link
                  key={st._id}
                  to={`/admin/students/${st._id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {capitalizeWords(st.name)}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {st.enrollementNumber} • {capitalizeWords(st.department)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={getStatusTone(st.status)}>
                      {capitalizeWords(st.status || 'Active')}
                    </Badge>
                    <span className="hidden text-xs text-slate-400 sm:inline">
                      {formatDate(st.createdAt)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Recent Courses
            </h2>
            <Link
              to="/admin/courses"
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
          ) : stats.recentCourses.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={BookOpen}
                title="No courses yet"
                description="Create your first course to build the catalog."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.recentCourses.map((c) => (
                <Link
                  key={c._id}
                  to={`/admin/courses/${c._id}`}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {capitalizeWords(c.courseName)}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {String(c.courseCode || '').toUpperCase()} • {capitalizeWords(c.department)}
                    </p>
                  </div>
                  <Badge tone="indigo">Sem {c.semester}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
