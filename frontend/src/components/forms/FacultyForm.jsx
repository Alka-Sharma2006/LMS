import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FormField, inputClassName } from './FormField';
import { Button } from '../common/Button';

export function FacultyForm({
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
      employeeId: '',
      specialization: '',
      department: '',
      experience: 0,
      role: 'faculty',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name || '',
        email: initialData.email || '',
        password: '',
        employeeId: initialData.employeeId || '',
        specialization: initialData.specialization || '',
        department: initialData.department || '',
        experience: initialData.experience ?? 0,
        role: initialData.role || 'faculty',
      });
    } else {
      reset({
        name: '',
        email: '',
        password: '',
        employeeId: '',
        specialization: '',
        department: '',
        experience: 0,
        role: 'faculty',
      });
    }
  }, [initialData, reset]);

  const handleFormSubmit = (values) => {
    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      employeeId: values.employeeId.trim(),
      specialization: values.specialization.trim(),
      department: values.department.trim(),
      experience: Number(values.experience),
    };

    if (isEdit) {
      payload.role = values.role;
    } else {
      payload.password = values.password;
    }

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Full Name" name="name" error={errors.name} required>
          <input
            id="name"
            type="text"
            placeholder="Dr. Meera Nair"
            className={inputClassName(Boolean(errors.name))}
            {...register('name', { required: 'Full name is required' })}
          />
        </FormField>

        <FormField label="Email Address" name="email" error={errors.email} required>
          <input
            id="email"
            type="email"
            placeholder="faculty@university.edu"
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
              placeholder="••••••••"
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

        <FormField label="Employee ID" name="employeeId" error={errors.employeeId} required>
          <input
            id="employeeId"
            type="text"
            placeholder="FAC-104"
            className={inputClassName(Boolean(errors.employeeId))}
            {...register('employeeId', { required: 'Employee ID is required' })}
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

        <FormField
          label="Specialization"
          name="specialization"
          error={errors.specialization}
          required
        >
          <input
            id="specialization"
            type="text"
            placeholder="Machine Learning"
            className={inputClassName(Boolean(errors.specialization))}
            {...register('specialization', {
              required: 'Specialization is required',
            })}
          />
        </FormField>

        <FormField
          label="Experience (Years)"
          name="experience"
          error={errors.experience}
          required
        >
          <input
            id="experience"
            type="number"
            min="0"
            step="1"
            className={inputClassName(Boolean(errors.experience))}
            {...register('experience', {
              required: 'Experience is required',
              min: { value: 0, message: 'Experience cannot be negative' },
              valueAsNumber: true,
            })}
          />
        </FormField>

        {isEdit && (
          <FormField label="Account Role" name="role" error={errors.role} required>
            <select
              id="role"
              className={inputClassName(Boolean(errors.role))}
              {...register('role', { required: 'Role is required' })}
            >
              <option value="faculty">Faculty</option>
              <option value="admin">Admin</option>
            </select>
          </FormField>
        )}
      </div>

      <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {isEdit ? 'Save Changes' : 'Add Faculty'}
        </Button>
      </div>
    </form>
  );
}
