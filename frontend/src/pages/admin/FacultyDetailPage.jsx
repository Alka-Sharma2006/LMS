import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  IdCard,
  Mail,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import {
  useDeleteFaculty,
  useFacultyMember,
  useUpdateFaculty,
} from '../../hooks/useFaculty';
import { useCourses } from '../../hooks/useCourses';
import { useToast } from '../../hooks/useToast';
import {
  capitalizeWords,
  formatDate,
  getErrorMessage,
  getInitials,
  normalizeString,
} from '../../utils/helpers';
import { Badge, getRoleTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card, PageHeader } from '../../components/common/Card';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { CourseMiniTile } from '../../components/common/CourseCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Loader } from '../../components/common/Loader';
import { Modal } from '../../components/common/Modal';
import { FacultyForm } from '../../components/forms/FacultyForm';

export default function FacultyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const { data: faculty, isLoading, isError, error, refetch } = useFacultyMember(id);
  const { data: courses = [] } = useCourses();
  const updateFaculty = useUpdateFaculty();
  const deleteFaculty = useDeleteFaculty();

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const departmentCourses = useMemo(() => {
    if (!faculty) return [];
    const dept = normalizeString(faculty.department);
    return courses.filter((c) => normalizeString(c.department) === dept);
  }, [faculty, courses]);

  const handleUpdate = async (payload) => {
    try {
      await updateFaculty.mutateAsync({ id, payload });
      toast.success('Faculty details updated successfully.');
      setEditOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update faculty details.'));
    }
  };

  const handleDelete = async () => {
    try {
      await deleteFaculty.mutateAsync(id);
      toast.success('Faculty member deleted successfully.');
      navigate('/admin/faculty', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete faculty member.'));
    }
  };

  if (isLoading) return <Loader label="Loading faculty profile..." />;

  if (isError) {
    return (
      <ErrorState
        title="Unable to load faculty details"
        message={getErrorMessage(error)}
        onRetry={refetch}
      />
    );
  }

  if (!faculty) {
    return (
      <EmptyState
        icon={Users}
        title="Faculty member not found"
        description="The requested faculty record could not be found."
        action={
          <Button onClick={() => navigate('/admin/faculty')}>Go Back</Button>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/admin/faculty')}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Faculty
        </button>
      </div>

      <PageHeader
        title={capitalizeWords(faculty.name)}
        description={`Employee ID: ${String(faculty.employeeId || '').toUpperCase()} • ${capitalizeWords(faculty.department)}`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" />
              Edit Faculty
            </Button>
            <Button variant="danger" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white">
              {getInitials(faculty.name)}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              {capitalizeWords(faculty.name)}
            </h2>
            <p className="text-sm text-slate-500">{faculty.email}</p>
            <div className="mt-3">
              <Badge tone={getRoleTone(faculty.role)}>
                {capitalizeWords(faculty.role)}
              </Badge>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <IdCard className="h-4 w-4 text-slate-400" />
                Employee ID
              </dt>
              <dd className="font-mono text-xs font-semibold uppercase text-slate-900">
                {faculty.employeeId}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Building2 className="h-4 w-4 text-slate-400" />
                Department
              </dt>
              <dd className="font-medium text-slate-900">
                {capitalizeWords(faculty.department)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Award className="h-4 w-4 text-slate-400" />
                Specialization
              </dt>
              <dd className="font-medium text-slate-900">
                {capitalizeWords(faculty.specialization)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Briefcase className="h-4 w-4 text-slate-400" />
                Experience
              </dt>
              <dd className="font-medium text-slate-900">
                {faculty.experience ?? 0} years
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                Email
              </dt>
              <dd className="truncate font-medium text-slate-900">{faculty.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Calendar className="h-4 w-4 text-slate-400" />
                Joined
              </dt>
              <dd className="font-medium text-slate-900">
                {formatDate(faculty.createdAt)}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Department Courses
              </h3>
              <p className="text-xs text-slate-500">
                Courses offered under the {capitalizeWords(faculty.department)} department
              </p>
            </div>
            <Badge tone="indigo">{departmentCourses.length} Courses</Badge>
          </div>

          {departmentCourses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No department courses"
              description="No courses are currently listed under this faculty member's department."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {departmentCourses.map((course) => (
                <CourseMiniTile
                  key={course._id}
                  course={course}
                  onClick={(c) => navigate(`/admin/courses/${c._id}`)}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      <Modal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Faculty Member"
        description="Update faculty profile details."
        size="lg"
      >
        <FacultyForm
          initialData={faculty}
          onSubmit={handleUpdate}
          onCancel={() => setEditOpen(false)}
          isSubmitting={updateFaculty.isPending}
        />
      </Modal>

      <ConfirmModal
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Faculty Member"
        message={`Are you sure you want to delete ${capitalizeWords(faculty.name)}? This action cannot be undone.`}
        confirmLabel="Delete Faculty"
        isLoading={deleteFaculty.isPending}
      />
    </div>
  );
}
