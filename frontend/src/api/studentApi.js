import axiosInstance from './axiosInstance';

export const studentApi = {
  getAllStudents: async () => {
    try {
      const { data } = await axiosInstance.get('/students');
      return Array.isArray(data?.students) ? data.students : [];
    } catch (error) {
      if (error?.response?.status === 404) {
        return [];
      }
      throw error;
    }
  },

  getStudentById: async (id) => {
    const { data } = await axiosInstance.get(`/student/${id}`);
    return data?.student;
  },

  createStudent: async (payload) => {
    const { data } = await axiosInstance.post('/students', payload);
    return data;
  },

  updateStudent: async (id, payload) => {
    const { data } = await axiosInstance.put(`/student/${id}`, payload);
    return data;
  },

  deleteStudent: async (id) => {
    const { data } = await axiosInstance.delete(`/student/${id}`);
    return data;
  },
};
