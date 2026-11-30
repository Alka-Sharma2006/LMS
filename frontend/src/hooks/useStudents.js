import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { studentApi } from '../api/studentApi';
import { authApi } from '../api/authApi';

export const STUDENT_KEYS = {
  all: ['students'],
  detail: (id) => ['students', id],
};

export function useStudents(options = {}) {
  return useQuery({
    queryKey: STUDENT_KEYS.all,
    queryFn: studentApi.getAllStudents,
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useStudent(id, options = {}) {
  return useQuery({
    queryKey: STUDENT_KEYS.detail(id),
    queryFn: () => studentApi.getStudentById(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: studentApi.createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDENT_KEYS.all });
    },
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => studentApi.updateStudent(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_KEYS.all });
      if (variables?.id) {
        queryClient.invalidateQueries({ queryKey: STUDENT_KEYS.detail(variables.id) });
      }
    },
  });
}

export function useUpdateStudentProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.updateStudentSelfProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDENT_KEYS.all });
    },
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: studentApi.deleteStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDENT_KEYS.all });
    },
  });
}
