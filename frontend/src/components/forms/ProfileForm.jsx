import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FormField, inputClassName } from './FormField';
import { Button } from '../common/Button';
import { GENDERS, ROLES } from '../../utils/constants';
import { toDateInputValue } from '../../utils/helpers';

export function StudentProfileForm({ user, onSubmit, isSubmitting = false }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      dob: '',
      gender: 'Male',
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
      country: '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        phone: user.phone || '',
        dob: toDateInputValue(user.dob),
        gender: user.gender || 'Male',
        line1: user.address?.line1 || '',
        line2: user.address?.line2 || '',
        city: user.address?.city || '',
        state: user.address?.state || '',
        pincode: user.address?.pincode || '',
        country: user.address?.country || '',
      });
    }
  }, [user, reset]);

  const handleFormSubmit = (values) => {
    // Strictly submit ONLY fields allowed by backend updateStudent when role === 'student'
    onSubmit({
      name: values.name.trim(),
      phone: values.phone.trim(),
      dob: values.dob,
      gender: values.gender,
      address: {
        line1: values.line1.trim(),
        line2: values.line2?.trim() || '',
        city: values.city.trim(),
        state: values.state.trim(),
        pincode: values.pincode.trim(),
        country: values.country.trim(),
      },
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Full Name" name="name" error={errors.name} required>
          <input
            id="name"
            type="text"
            className={inputClassName(Boolean(errors.name))}
            {...register('name', { required: 'Name is required' })}
          />
        </FormField>

        <FormField label="Phone Number" name="phone" error={errors.phone} required>
          <input
            id="phone"
            type="tel"
            className={inputClassName(Boolean(errors.phone))}
            {...register('phone', { required: 'Phone number is required' })}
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

      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Residential Address
        </h4>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Address Line 1" name="line1" error={errors.line1} required>
            <input
              id="line1"
              type="text"
              className={inputClassName(Boolean(errors.line1))}
              {...register('line1', { required: 'Address line 1 is required' })}
            />
          </FormField>

          <FormField label="Address Line 2" name="line2" error={errors.line2}>
            <input
              id="line2"
              type="text"
              className={inputClassName(false)}
              {...register('line2')}
            />
          </FormField>

          <FormField label="City" name="city" error={errors.city} required>
            <input
              id="city"
              type="text"
              className={inputClassName(Boolean(errors.city))}
              {...register('city', { required: 'City is required' })}
            />
          </FormField>

          <FormField label="State" name="state" error={errors.state} required>
            <input
              id="state"
              type="text"
              className={inputClassName(Boolean(errors.state))}
              {...register('state', { required: 'State is required' })}
            />
          </FormField>

          <FormField label="Pincode" name="pincode" error={errors.pincode} required>
            <input
              id="pincode"
              type="text"
              className={inputClassName(Boolean(errors.pincode))}
              {...register('pincode', { required: 'Pincode is required' })}
            />
          </FormField>

          <FormField label="Country" name="country" error={errors.country} required>
            <input
              id="country"
              type="text"
              className={inputClassName(Boolean(errors.country))}
              {...register('country', { required: 'Country is required' })}
            />
          </FormField>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => reset()}
          disabled={!isDirty || isSubmitting}
        >
          Reset
        </Button>
        <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
          Update Profile
        </Button>
      </div>
    </form>
  );
}

export function FacultyProfileForm({ user, onSubmit, isSubmitting = false }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      employeeId: '',
      specialization: '',
      department: '',
      experience: 0,
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        email: user.email || '',
        employeeId: user.employeeId || '',
        specialization: user.specialization || '',
        department: user.department || '',
        experience: user.experience ?? 0,
      });
    }
  }, [user, reset]);

  const handleFormSubmit = (values) => {
    onSubmit({
      name: values.name.trim(),
      email: values.email.trim(),
      employeeId: values.employeeId.trim(),
      specialization: values.specialization.trim(),
      department: values.department.trim(),
      experience: Number(values.experience),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Full Name" name="name" error={errors.name} required>
          <input
            id="name"
            type="text"
            className={inputClassName(Boolean(errors.name))}
            {...register('name', { required: 'Full name is required' })}
          />
        </FormField>

        <FormField label="Email Address" name="email" error={errors.email} required>
          <input
            id="email"
            type="email"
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

        <FormField label="Employee ID" name="employeeId" error={errors.employeeId} required>
          <input
            id="employeeId"
            type="text"
            className={inputClassName(Boolean(errors.employeeId))}
            {...register('employeeId', { required: 'Employee ID is required' })}
          />
        </FormField>

        <FormField label="Department" name="department" error={errors.department} required>
          <input
            id="department"
            type="text"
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
            className={inputClassName(Boolean(errors.experience))}
            {...register('experience', {
              required: 'Experience is required',
              min: { value: 0, message: 'Experience cannot be negative' },
              valueAsNumber: true,
            })}
          />
        </FormField>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => reset()}
          disabled={!isDirty || isSubmitting}
        >
          Reset
        </Button>
        <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
          Update Profile
        </Button>
      </div>
    </form>
  );
}

export function ProfileForm({ user, onSubmit, isSubmitting }) {
  if (user?.role === ROLES.STUDENT) {
    return (
      <StudentProfileForm
        user={user}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
      />
    );
  }
  return (
    <FacultyProfileForm
      user={user}
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
    />
  );
}
