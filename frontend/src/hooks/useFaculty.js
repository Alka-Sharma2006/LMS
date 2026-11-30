import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { facultyApi } from '../api/facultyApi';

export const FACULTY_KEYS = {
  all: ['faculty'],
  detail: (id) => ['faculty', id],
};

export function useFacultyList(options = {}) {
  return useQuery({
    queryKey: FACULTY_KEYS.all,
    queryFn: facultyApi.getAllFaculty,
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useFacultyMember(id, options = {}) {
  return useQuery({
    queryKey: FACULTY_KEYS.detail(id),
    queryFn: () => facultyApi.getFacultyById(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
    ...options,
  });
}

export function useCreateFaculty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: facultyApi.createFaculty,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FACULTY_KEYS.all });
    },
  });
}

export function useUpdateFaculty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => facultyApi.updateFaculty(id, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: FACULTY_KEYS.all });
      if (variables?.id) {
        queryClient.invalidateQueries({ queryKey: FACULTY_KEYS.detail(variables.id) });
      }
    },
  });
}

export function useDeleteFaculty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: facultyApi.deleteFaculty,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FACULTY_KEYS.all });
    },
  });
}
