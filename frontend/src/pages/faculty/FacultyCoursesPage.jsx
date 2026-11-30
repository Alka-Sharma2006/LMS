import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Plus, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import {
  useCourses,
  useCreateCourse,
  useDeleteCourse,
  useUpdateCourse,
} from '../../hooks/useCourses';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { SEMESTERS } from '../../utils/constants';
import {
  capitalizeWords,
  getErrorMessage,
  normalizeString,
} from '../../utils/helpers';
import { PageHeader } from '../../components/common/Card';
import { CourseCard } from '../../components/common/CourseCard';
import { Button } from '../../components/common/Button';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { CardGridSkeleton } from '../../components/common/Skeleton';
import { Modal } from '../../components/common/Modal';
import { CourseForm } from '../../components/forms/CourseForm';
import { Pagination } from '../../components/tables/Pagination';

const COURSE_PAGE_SIZE = 9;

export default function FacultyCoursesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const { data: courses = [], isLoading, isError, error, refetch } = useCourses();
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const [scope, setScope] = useState('department');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);

  const departments = useMemo(() => {
    const map = new Map();
    courses.forEach((course) => {
      if (course.department) {
        const key = normalizeString(course.department);
        if (!map.has(key)) map.set(key, capitalizeWords(course.department));
      }
    });
    return Array.from(map.entries());
  }, [courses]);

  const filteredCourses = useMemo(() => {
    const term = normalizeString(debouncedSearch);
    const myDept = normalizeString(user?.department);

    return courses.filter((c) => {
      if (scope === 'department' && normalizeString(c.department) !== myDept) {
        return false;
      }
      if (
        departmentFilter !== 'all' &&
        normalizeString(c.department) !== departmentFilter
      ) {
        return false;
      }
      if (semesterFilter !== 'all' && String(c.semester) !== String(semesterFilter)) {
        return false;
      }
      if (!term) return true;
      return (
        normalizeString(c.courseName).includes(term) ||
        normalizeString(c.courseCode).includes(term) ||
        normalizeString(c.department).includes(term)
      );
    });
  }, [courses, departmentFilter, scope, user?.department, semesterFilter, debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / COURSE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedCourses = useMemo(() => {
    const start = (safePage - 1) * COURSE_PAGE_SIZE;
    return filteredCourses.slice(start, start + COURSE_PAGE_SIZE);
  }, [filteredCourses, safePage]);

  const handleView = useCallback(
    (course) => {
      navigate(`/faculty/courses/${course._id}`);
    },
    [navigate]
  );

  const handleEdit = useCallback((course) => {
    setEditingCourse(course);
    setFormOpen(true);
  }, []);

  const handleFormSubmit = async (payload) => {
    try {
      if (editingCourse) {
        await updateCourse.mutateAsync({ id: editingCourse._id, payload });
        toast.success('Course updated successfully.');
      } else {
        await createCourse.mutateAsync(payload);
        toast.success('Course created successfully.');
      }
      setFormOpen(false);
      setEditingCourse(null);
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, 'Failed to save course.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCourse) return;
    try {
      await deleteCourse.mutateAsync(deletingCourse._id);
      toast.success('Course deleted successfully.');
      setDeletingCourse(null);
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, 'Failed to delete course.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Manage Courses"
        description="Create, search, update, and organize courses across departments and semesters."
        actions={
          <Button
            onClick={() => {
              setEditingCourse(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Create Course
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search courses..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setScope('department');
                setDepartmentFilter('all');
                setSemesterFilter('all');
                setPage(1);
              }}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                scope === 'department'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Department
            </button>
            <button
              type="button"
              onClick={() => {
                setScope('all');
                setDepartmentFilter('all');
                setSemesterFilter('all');
                setPage(1);
              }}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                scope === 'all'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Courses
            </button>
          </div>

          {scope === 'all' && (
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
              aria-label="Filter by department"
            >
              <option value="all">All Departments</option>
              {departments.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          )}

          <select
            value={semesterFilter}
            onChange={(e) => {
              setSemesterFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            aria-label="Filter by semester"
          >
            <option value="all">All Semesters</option>
            {SEMESTERS.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : isError ? (
        <ErrorState
          title="Unable to load courses"
          message={getErrorMessage(error)}
          onRetry={refetch}
        />
      ) : paginatedCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description="No courses match your selected department or semester filter."
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedCourses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={setDeletingCourse}
                canManage
              />
            ))}
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredCourses.length}
              pageSize={COURSE_PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      <Modal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingCourse(null);
        }}
        title={editingCourse ? 'Edit Course' : 'Create Course'}
        description={
          editingCourse
            ? 'Update course information.'
            : 'Add a new course to the institution catalog.'
        }
      >
        <CourseForm
          initialData={editingCourse}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditingCourse(null);
          }}
          isSubmitting={createCourse.isPending || updateCourse.isPending}
        />
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deletingCourse)}
        onClose={() => setDeletingCourse(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Course"
        message={`Are you sure you want to delete "${capitalizeWords(deletingCourse?.courseName)}"? This action cannot be undone.`}
        confirmLabel="Delete Course"
        isLoading={deleteCourse.isPending}
      />
    </div>
  );
}
