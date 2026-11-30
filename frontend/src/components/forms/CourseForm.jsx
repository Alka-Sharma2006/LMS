import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { FormField, inputClassName } from './FormField';
import { Button } from '../common/Button';
import { SEMESTERS } from '../../utils/constants';

export function CourseForm({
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
      courseName: '',
      courseCode: '',
      department: '',
      semester: 1,
      description: '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        courseName: initialData.courseName || '',
        courseCode: initialData.courseCode || '',
        department: initialData.department || '',
        semester: Number(initialData.semester) || 1,
        description: initialData.description || '',
      });
    } else {
      reset({
        courseName: '',
        courseCode: '',
        department: '',
        semester: 1,
        description: '',
      });
    }
  }, [initialData, reset]);

  const handleFormSubmit = (values) => {
    onSubmit({
      courseName: values.courseName.trim(),
      courseCode: values.courseCode.trim(),
      department: values.department.trim(),
      semester: Number(values.semester),
      description: values.description.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Course Name"
          name="courseName"
          error={errors.courseName}
          required
          className="sm:col-span-2"
        >
          <input
            id="courseName"
            type="text"
            placeholder="Data Structures and Algorithms"
            className={inputClassName(Boolean(errors.courseName))}
            {...register('courseName', { required: 'Course name is required' })}
          />
        </FormField>

        <FormField label="Course Code" name="courseCode" error={errors.courseCode} required>
          <input
            id="courseCode"
            type="text"
            placeholder="CS201"
            className={inputClassName(Boolean(errors.courseCode))}
            {...register('courseCode', { required: 'Course code is required' })}
          />
        </FormField>

        <FormField label="Semester" name="semester" error={errors.semester} required>
          <select
            id="semester"
            className={inputClassName(Boolean(errors.semester))}
            {...register('semester', {
              required: 'Semester is required',
              valueAsNumber: true,
              min: { value: 1, message: 'Semester must be between 1 and 8' },
              max: { value: 8, message: 'Semester must be between 1 and 8' },
            })}
          >
            {SEMESTERS.map((sem) => (
              <option key={sem} value={Number(sem)}>
                Semester {sem}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Department"
          name="department"
          error={errors.department}
          required
          className="sm:col-span-2"
        >
          <input
            id="department"
            type="text"
            placeholder="Computer Science"
            className={inputClassName(Boolean(errors.department))}
            {...register('department', { required: 'Department is required' })}
          />
        </FormField>

        <FormField
          label="Description"
          name="description"
          error={errors.description}
          required
          className="sm:col-span-2"
        >
          <textarea
            id="description"
            rows={3}
            placeholder="Core concepts, syllabus summary, and learning outcomes..."
            className={inputClassName(Boolean(errors.description))}
            {...register('description', { required: 'Description is required' })}
          />
        </FormField>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
        <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {isEdit ? 'Save Course' : 'Create Course'}
        </Button>
      </div>
    </form>
  );
}
