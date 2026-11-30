import { Building2, Calendar, IdCard, Mail, Shield, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useUpdateStudentProfile } from '../../hooks/useStudents';
import { useUpdateFaculty } from '../../hooks/useFaculty';
import { useToast } from '../../hooks/useToast';
import { ROLES } from '../../utils/constants';
import {
  capitalizeWords,
  formatDate,
  getErrorMessage,
  getInitials,
} from '../../utils/helpers';
import { Card, PageHeader } from '../../components/common/Card';
import { Badge, getRoleTone, getStatusTone } from '../../components/common/Badge';
import { ProfileForm } from '../../components/forms/ProfileForm';

export default function ProfilePage() {
  const { user, role, refreshUser } = useAuth();
  const toast = useToast();

  const updateStudentProfile = useUpdateStudentProfile();
  const updateFacultyProfile = useUpdateFaculty();

  const isSubmitting =
    updateStudentProfile.isPending || updateFacultyProfile.isPending;

  const handleUpdate = async (payload) => {
    try {
      if (role === ROLES.STUDENT) {
        await updateStudentProfile.mutateAsync(payload);
      } else {
        const facultyId = user?._id || user?.id;
        await updateFacultyProfile.mutateAsync({ id: facultyId, payload });
      }
      await refreshUser();
      toast.success('Profile updated successfully.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update profile.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description={
          role === ROLES.STUDENT
            ? 'Review your academic record and update your personal contact details.'
            : 'Manage your personal and institutional profile information.'
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Account Overview Card */}
        <Card className="p-6 lg:col-span-1">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-sm">
              {getInitials(user?.name)}
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              {capitalizeWords(user?.name)}
            </h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <div className="mt-3 flex items-center gap-2">
              <Badge tone={getRoleTone(role)}>{capitalizeWords(role)}</Badge>
              {user?.status && (
                <Badge tone={getStatusTone(user.status)}>
                  {capitalizeWords(user.status)}
                </Badge>
              )}
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                Email
              </dt>
              <dd className="truncate font-medium text-slate-900">{user?.email}</dd>
            </div>

            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-slate-500">
                <Building2 className="h-4 w-4 text-slate-400" />
                Department
              </dt>
              <dd className="font-medium text-slate-900">
                {capitalizeWords(user?.department)}
              </dd>
            </div>

            {role === ROLES.STUDENT ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <IdCard className="h-4 w-4 text-slate-400" />
                    Enrollment
                  </dt>
                  <dd className="font-mono text-xs font-semibold text-slate-900">
                    {user?.enrollementNumber || '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <User className="h-4 w-4 text-slate-400" />
                    Semester
                  </dt>
                  <dd className="font-medium text-slate-900">
                    Semester {user?.semester || '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Admitted
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {formatDate(user?.admissionDate)}
                  </dd>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <IdCard className="h-4 w-4 text-slate-400" />
                    Employee ID
                  </dt>
                  <dd className="font-mono text-xs font-semibold uppercase text-slate-900">
                    {user?.employeeId || '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Shield className="h-4 w-4 text-slate-400" />
                    Specialization
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {capitalizeWords(user?.specialization)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-slate-500">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Experience
                  </dt>
                  <dd className="font-medium text-slate-900">
                    {user?.experience ?? 0} years
                  </dd>
                </div>
              </>
            )}
          </dl>
        </Card>

        {/* Editable Form Card */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-5 border-b border-slate-100 pb-4">
            <h3 className="text-base font-semibold text-slate-900">
              Edit Permitted Profile Fields
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {role === ROLES.STUDENT
                ? 'Students may update personal details (name, phone, date of birth, gender, and address). Academic fields are read-only.'
                : 'Update your faculty profile information.'}
            </p>
          </div>
          <ProfileForm
            user={user}
            onSubmit={handleUpdate}
            isSubmitting={isSubmitting}
          />
        </Card>
      </div>
    </div>
  );
}
