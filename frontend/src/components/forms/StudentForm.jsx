import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Info } from 'lucide-react';
import { FormField, inputClassName } from './FormField';
import { Button } from '../common/Button';
import { GENDERS, SEMESTERS, STUDENT_STATUSES } from '../../utils/constants';
import { capitalizeWords, toDateInputValue } from '../../utils/helpers';

export function StudentForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}) {
  const isEdit = Boolean(initialData?._id);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      phone: '',
      dob: '',
      gender: 'Male',
      enrollementNumber: '',
      department: '',
      semester: '1',
      admissionDate: '',
      status: 'Active',
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
      country: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        dob: toDateInputValue(initialData.dob),
        gender: initialData.gender || 'Male',
        enrollementNumber: initialData.enrollementNumber || '',
        department: initialData.department || '',
        semester: String(initialData.semester || '1'),
        status: initialData.status || 'Active',
        admissionDate: toDateInputValue(initialData.admissionDate),
        line1: initialData.address?.line1 || '',
        line2: initialData.address?.line2 || '',
        city: initialData.address?.city || '',
        state: initialData.address?.state || '',
        pincode: initialData.address?.pincode || '',
        country: initialData.address?.country || '',
      });
    } else {
      reset({
        name: '',
        email: '',
        password: '',
        phone: '',
        dob: '',
        gender: 'Male',
        enrollementNumber: '',
        department: '',
        semester: '1',
        admissionDate: '',
        status: 'Active',
        line1: '',
        line2: '',
        city: '',
        state: '',
        pincode: '',
        country: '',
      });
    }
  }, [initialData, reset]);

  const handleFormSubmit = (values) => {
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      dob: values.dob,
      gender: values.gender,
      enrollementNumber: values.enrollementNumber.trim(),
      department: values.department.trim(),
      semester: String(values.semester),
      admissionDate: values.admissionDate,
      address: {
        line1: values.line1.trim(),
        line2: values.line2?.trim() || '',
        city: values.city.trim(),
        state: values.state.trim(),
        pincode: values.pincode.trim(),
        country: values.country.trim(),
      },
    };
    if (!isEdit) payload.password = values.password;
    if (isEdit) payload.status = values.status;
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {isEdit && (
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <div>
            <p className="font-semibold">
              Editing {capitalizeWords(initialData.name)} ({initialData.enrollementNumber})
            </p>
            <p className="mt-0.5 text-blue-700">
              Update this student's personal, contact, academic, and status information.
            </p>
          </div>
        </div>
      )}
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Personal Information
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Full Name" name="name" error={errors.name} required>
            <input
              id="name"
              type="text"
              placeholder="Aarav Sharma"
              className={inputClassName(Boolean(errors.name))}
              {...register('name', { required: 'Full name is required' })}
            />
          </FormField>

          <FormField label="Email Address" name="email" error={errors.email} required>
            <input
              id="email"
              type="email"
              placeholder="student@university.edu"
              className={inputClassName(Boolean(errors.email))}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address',
                },
              })}
            />
          </FormField>

          {!isEdit && (
            <FormField
              label="Password"
              name="password"
              error={errors.password}
              required
              hint="Minimum 8 characters"
            >
              <input
                id="password"
                type="password"
                placeholder="Enter a temporary password"
                className={inputClassName(Boolean(errors.password))}
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Password must be at least 8 characters long',
                  },
                })}
              />
            </FormField>
          )}

          <FormField label="Phone Number" name="phone" error={errors.phone} required>
            <input
              id="phone"
              type="tel"
              placeholder="9876543210"
              className={inputClassName(Boolean(errors.phone))}
              {...register('phone', {
                required: 'Phone number is required',
                pattern: {
                  value: /^[0-9+(). -]{7,20}$/,
                  message: 'Enter a valid phone number',
                },
              })}
            />
          </FormField>

          <FormField label="Date of Birth" name="dob" error={errors.dob} required>
            <input
              id="dob"
              type="date"
              className={inputClassName(Boolean(errors.dob))}
              {...register('dob', { required: 'Date of birth is required' })}
            />
          </FormField>

          <FormField label="Gender" name="gender" error={errors.gender} required>
            <select
              id="gender"
              className={inputClassName(Boolean(errors.gender))}
              {...register('gender', { required: 'Gender is required' })}
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </FormField>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Academic Details
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            label="Enrollment Number"
            name="enrollementNumber"
            error={errors.enrollementNumber}
            required
          >
            <input
              id="enrollementNumber"
              type="text"
              placeholder="ENR2026001"
              className={inputClassName(Boolean(errors.enrollementNumber))}
              {...register('enrollementNumber', {
                required: 'Enrollment number is required',
              })}
            />
          </FormField>

          <FormField label="Department" name="department" error={errors.department} required>
            <input
              id="department"
              type="text"
              placeholder="Computer Science"
              className={inputClassName(Boolean(errors.department))}
              {...register('department', { required: 'Department is required' })}
            />
          </FormField>

          <FormField label="Semester" name="semester" error={errors.semester} required>
            <select
              id="semester"
              className={inputClassName(Boolean(errors.semester))}
              {...register('semester', { required: 'Semester is required' })}
            >
              {SEMESTERS.map((sem) => (
                <option key={sem} value={sem}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Admission Date"
            name="admissionDate"
            error={errors.admissionDate}
            required
          >
            <input
              id="admissionDate"
              type="date"
              className={inputClassName(Boolean(errors.admissionDate))}
              {...register('admissionDate', {
                required: 'Admission date is required',
              })}
            />
          </FormField>
          {isEdit && (
            <FormField label="Status" name="status" error={errors.status} required>
              <select
                id="status"
                className={inputClassName(Boolean(errors.status))}
                {...register('status', { required: 'Status is required' })}
              >
                {STUDENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {capitalizeWords(status)}
                  </option>
                ))}
              </select>
            </FormField>
          )}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Address
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Address Line 1" name="line1" error={errors.line1} required>
            <input
              id="line1"
              type="text"
              placeholder="123 Campus Road"
              className={inputClassName(Boolean(errors.line1))}
              {...register('line1', { required: 'Address line 1 is required' })}
            />
          </FormField>

          <FormField label="Address Line 2" name="line2" error={errors.line2}>
            <input
              id="line2"
              type="text"
              placeholder="Apartment / Suite (optional)"
              className={inputClassName(false)}
              {...register('line2')}
            />
          </FormField>

          <FormField label="City" name="city" error={errors.city} required>
            <input
              id="city"
              type="text"
              placeholder="Bengaluru"
              className={inputClassName(Boolean(errors.city))}
              {...register('city', { required: 'City is required' })}
            />
          </FormField>

          <FormField label="State" name="state" error={errors.state} required>
            <input
              id="state"
              type="text"
              placeholder="Karnataka"
              className={inputClassName(Boolean(errors.state))}
              {...register('state', { required: 'State is required' })}
            />
          </FormField>

          <FormField label="Pincode" name="pincode" error={errors.pincode} required>
            <input
              id="pincode"
              type="text"
              placeholder="560001"
              className={inputClassName(Boolean(errors.pincode))}
              {...register('pincode', { required: 'Pincode is required' })}
            />
          </FormField>

          <FormField label="Country" name="country" error={errors.country} required>
            <input
              id="country"
              type="text"
              placeholder="India"
              className={inputClassName(Boolean(errors.country))}
              {...register('country', { required: 'Country is required' })}
            />
          </FormField>
        </div>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {isEdit ? 'Save Changes' : 'Add Student'}
        </Button>
      </div>
    </form>
  );
}
