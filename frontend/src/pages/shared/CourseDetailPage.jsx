import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  GraduationCap,
  Mail,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCourse, useDeleteCourse, useUpdateCourse } from '../../hooks/useCourses';
import { useFacultyList } from '../../hooks/useFaculty';
import { useStudents } from '../../hooks/useStudents';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';
import { canManageCourses } from '../../utils/permissions';
import {
  capitalizeWords,
  formatDate,
  getErrorMessage,
  getInitials,
  normalizeString,
} from '../../utils/helpers';
import { Badge, getStatusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card, PageHeader } from '../../components/common/Card';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Loader } from '../../components/common/Loader';
import { Modal } from '../../components/common/Modal';
import { CourseForm } from '../../components/forms/CourseForm';

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const toast = useToast();

  const canManage = canManageCourses(role);
  const canViewStudents = role === ROLES.ADMIN || role === ROLES.FACULTY;
  const canViewFaculty = role !== ROLES.STUDENT;

  const {
    data: course,
    isLoading: courseLoading,
    isError: courseError,
    error: courseErrObj,
    refetch: refetchCourse,
  } = useCourse(id);

  const { data: facultyList = [], isLoading: facultyLoading } = useFacultyList({
    enabled: canViewFaculty,
  });
  const { data: studentList = [], isLoading: studentsLoading } = useStudents({
    enabled: canViewStudents,
  });

  const updateCourse = useUpdateCourse();
  const deleteCourse = useDeleteCourse();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const departmentInstructors = useMemo(() => {
    if (!course) return [];
    const targetDept = normalizeString(course.department);
    return facultyList.filter(
      (f) => normalizeString(f.department) === targetDept && f.role !== ROLES.ADMIN
    );
  }, [course, facultyList]);

  const matchingStudents = useMemo(() => {
    if (!course || !canViewStudents) return [];
    const targetDept = normalizeString(course.department);
    const targetSem = String(course.semester ?? '');
    return studentList.filter(
      (s) =>
        normalizeString(s.department) === targetDept &&
        String(s.semester ?? '') === targetSem
    );
  }, [course, studentList, canViewStudents]);

  const handleBack = () => {
    if (role === ROLES.ADMIN) navigate('/admin/courses');
    else if (role === ROLES.FACULTY) navigate('/faculty/courses');
    else navigate('/student/courses');
  };

  const handleUpdate = async (payload) => {
    try {
      await updateCourse.mutateAsync({ id, payload });
      toast.success('Course updated successfully.');
      setEditOpen(false);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update course.'));
    }
  };

  const handleDelete = async () => {
    try {
      await deleteCourse.mutateAsync(id);
      toast.success('Course deleted successfully.');
      navigate(role === ROLES.ADMIN ? '/admin/courses' : '/faculty/courses', {
        replace: true,
      });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete course.'));
    }
  };

  if (courseLoading) {
    return <Loader label="Loading course details..." />;
  }

  if (courseError) {
    return (
      <ErrorState
        title="Unable to load course"
        message={getErrorMessage(courseErrObj)}
        onRetry={refetchCourse}
      />
    );
  }

  if (!course) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Course not found"
        description="The requested course record could not be found."
        action={<Button onClick={handleBack}>Go Back</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses
        </button>
      </div>

      <PageHeader
        title={capitalizeWords(course.courseName)}
        description={`Course Code: ${String(course.courseCode || '').toUpperCase()} • ${capitalizeWords(course.department)}`}
        actions={
          canManage && (
            <>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" />
                Edit Course
              </Button>
              <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </>
          )
        }
      />

      {/* Course Metadata Card */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone="indigo" className="uppercase">
            {course.courseCode}
          </Badge>
          <Badge tone="blue">Semester {course.semester}</Badge>
          <Badge tone="slate">{capitalizeWords(course.department)}</Badge>
        </div>

        <h2 className="mt-4 text-sm font-semibold uppercase tracking-wider text-slate-500">
          Course Description
        </h2>
        <p className="mt-2 leading-relaxed text-slate-700">{course.description}</p>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Department</p>
              <p className="text-sm font-semibold text-slate-900">
                {capitalizeWords(course.department)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Academic Term</p>
              <p className="text-sm font-semibold text-slate-900">
                Semester {course.semester}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Calendar className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">Created On</p>
              <p className="text-sm font-semibold text-slate-900">
                {formatDate(course.createdAt)}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Instructor Information (matched by department) */}
      {canViewFaculty && (
        <Card className="p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Department Instructors
            </h2>
            <p className="text-xs text-slate-500">
              Faculty members in the {capitalizeWords(course.department)} department
            </p>
          </div>
          <Badge tone="blue">{departmentInstructors.length} Instructors</Badge>
        </div>

        {facultyLoading ? (
          <Loader label="Loading instructors..." />
        ) : departmentInstructors.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No department instructors found"
            description={`No faculty profiles are currently assigned to ${capitalizeWords(course.department)}.`}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departmentInstructors.map((inst) => (
              <div
                key={inst._id}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  {getInitials(inst.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {capitalizeWords(inst.name)}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {capitalizeWords(inst.specialization)}
                  </p>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{inst.email}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">
                    ID: {String(inst.employeeId || '').toUpperCase()} • {inst.experience} yrs exp
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
        </Card>
      )}

      {/* Matching Students (Admin & Faculty only) */}
      {canViewStudents && (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-1 border-b border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Students in This Department & Semester
              </h2>
              <p className="text-xs text-slate-500">
                Students in {capitalizeWords(course.department)} • Semester {course.semester}
              </p>
            </div>
            <Badge tone="emerald">{matchingStudents.length} Students</Badge>
          </div>

          {studentsLoading ? (
            <Loader label="Loading students..." />
          ) : matchingStudents.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={GraduationCap}
                title="No matching students"
                description={`No students are currently registered in ${capitalizeWords(course.department)} Semester ${course.semester}.`}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-6 py-3">Enrollment No.</th>
                    <th className="px-6 py-3">Phone</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {matchingStudents.map((st) => (
                    <tr key={st._id} className="hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-6 py-3.5">
                        <p className="font-medium text-slate-900">
                          {capitalizeWords(st.name)}
                        </p>
                        <p className="text-xs text-slate-500">{st.email}</p>
                      </td>
                      <td className="whitespace-nowrap px-6 py-3.5 font-mono text-xs text-slate-700">
                        {st.enrollementNumber}
                      </td>
                      <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                        {st.phone}
                      </td>
                      <td className="whitespace-nowrap px-6 py-3.5">
                        <Badge tone={getStatusTone(st.status)}>
                          {capitalizeWords(st.status)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {canManage && (
        <>
          <Modal
            isOpen={editOpen}
            onClose={() => setEditOpen(false)}
            title="Edit Course"
            description="Update course information."
          >
            <CourseForm
              initialData={course}
              onSubmit={handleUpdate}
              onCancel={() => setEditOpen(false)}
              isSubmitting={updateCourse.isPending}
            />
          </Modal>

          <ConfirmModal
            isOpen={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            onConfirm={handleDelete}
            title="Delete Course"
            message={`Are you sure you want to delete "${capitalizeWords(course.courseName)}"? This action cannot be undone.`}
            confirmLabel="Delete Course"
            isLoading={deleteCourse.isPending}
          />
        </>
      )}
    </div>
  );
}
