import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Calendar,
  GraduationCap,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import {
  useDeleteStudent,
  useStudent,
  useUpdateStudent,
} from '../../hooks/useStudents';
import { useCourses } from '../../hooks/useCourses';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';
import { canManageStudents } from '../../utils/permissions';
import {
  capitalizeWords,
  formatAddress,
  formatDate,
  getErrorMessage,
  getInitials,
  normalizeString,
} from '../../utils/helpers';
import { Badge, getStatusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card, PageHeader } from '../../components/common/Card';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { CourseMiniTile } from '../../components/common/CourseCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Loader } from '../../components/common/Loader';
import { Modal } from '../../components/common/Modal';
import { StudentForm } from '../../components/forms/StudentForm';

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const toast = useToast();

  const canManage = canManageStudents(role);

  const { data: student, isLoading, isError, error, refetch } = useStudent(id);
  const { data: courses = [] } = useCourses();
  const updateStudent = useUpdateStudent();
  const deleteStudent = useDeleteStudent();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const matchingCourses = useMemo(() => {
    if (!student) return [];
    const dept = normalizeString(student.department);
    const sem = String(student.semester ?? '');
    return courses.filter(
      (c) =>
        normalizeString(c.department) === dept &&
        String(c.semester ?? '') === sem
    );
  }, [student, courses]);

  const handleBack = () => {
    navigate(role === ROLES.ADMIN ? '/admin/students' : '/faculty/students');
  };

  const handleUpdate = async (payload) => {
    try {
      await updateStudent.mutateAsync({ id, payload });
      toast.success('Student updated successfully.');
      setEditOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update student.'));
    }
  };

  const handleDelete = async () => {
    try {
      await deleteStudent.mutateAsync(id);
      toast.success('Student deleted successfully.');
      navigate(role === ROLES.ADMIN ? '/admin/students' : '/faculty/students', {
        replace: true,
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete student.'));
    }
  };

  if (isLoading) return <Loader label="Loading student record..." />;

  if (isError) {
    return (
      <ErrorState
        title="Unable to load student details"
        message={getErrorMessage(error)}
        onRetry={refetch}
      />
    );
  }

  if (!student) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="Student not found"
        description="This student record does not exist or may have been removed."
        action={<Button onClick={handleBack}>Go Back</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Students
        </button>
      </div>

      <PageHeader
        title={capitalizeWords(student.name)}
        description={`Enrollment ID: ${student.enrollementNumber || '—'} • ${capitalizeWords(student.department)}`}
        actions={
          canManage && (
            <>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" />
                Edit Student
              </Button>
              <Button variant="danger" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </>
          )
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white">
              {getInitials(student.name)}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              {capitalizeWords(student.name)}
            </h2>
            <p className="text-sm text-slate-500">{student.email}</p>
            <div className="mt-3">
              <Badge tone={getStatusTone(student.status)}>
                {capitalizeWords(student.status || 'Active')}
              </Badge>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <IdCard className="h-4 w-4 text-slate-400" />
                Enrollment
              </dt>
              <dd className="font-mono text-xs font-semibold text-slate-900">
                {student.enrollementNumber || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Building2 className="h-4 w-4 text-slate-400" />
                Department
              </dt>
              <dd className="font-medium text-slate-900">
                {capitalizeWords(student.department)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <GraduationCap className="h-4 w-4 text-slate-400" />
                Semester
              </dt>
              <dd className="font-medium text-slate-900">
                Semester {student.semester || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-4 w-4 text-slate-400" />
                Admission Date
              </dt>
              <dd className="font-medium text-slate-900">
                {formatDate(student.admissionDate)}
              </dd>
            </div>
          </dl>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card className="p-6">
            <h3 className="mb-4 text-base font-semibold text-slate-900">
              Personal & Contact Information
            </h3>
            <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-medium text-slate-900">{student.email || '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="font-medium text-slate-900">{student.phone || '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Gender</p>
                  <p className="font-medium text-slate-900">{student.gender || '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Date of Birth</p>
                  <p className="font-medium text-slate-900">
                    {formatDate(student.dob)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 sm:col-span-2">
                <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                <div>
                  <p className="text-xs text-slate-500">Residential Address</p>
                  <p className="font-medium text-slate-900">
                    {formatAddress(student.address)}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Semester Courses
                </h3>
                <p className="text-xs text-slate-500">
                  Courses matching {capitalizeWords(student.department)} • Semester{' '}
                  {student.semester}
                </p>
              </div>
              <Badge tone="indigo">{matchingCourses.length} Courses</Badge>
            </div>
            {matchingCourses.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No courses for this term"
                description="No courses are currently configured for this student's department and semester."
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {matchingCourses.map((course) => (
                  <CourseMiniTile
                    key={course._id}
                    course={course}
                    onClick={(c) =>
                      navigate(
                        role === ROLES.ADMIN
                          ? `/admin/courses/${c._id}`
                          : `/faculty/courses/${c._id}`
                      )
                    }
                  />
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {canManage && (
        <>
          <Modal
            isOpen={editOpen}
            onClose={() => setEditOpen(false)}
            title="Edit Student"
            description="Update academic and account status fields."
          >
            <StudentForm
              initialData={student}
              onSubmit={handleUpdate}
              onCancel={() => setEditOpen(false)}
              isSubmitting={updateStudent.isPending}
            />
          </Modal>

          <ConfirmModal
            isOpen={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            onConfirm={handleDelete}
            title="Delete Student"
            message={`Are you sure you want to delete ${capitalizeWords(student.name)}? This action cannot be undone.`}
            confirmLabel="Delete Student"
            isLoading={deleteStudent.isPending}
          />
        </>
      )}
    </div>
  );
}
