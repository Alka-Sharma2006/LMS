import axiosInstance from './axiosInstance';

export const facultyApi = {
  getAllFaculty: async () => {
    try {
      const { data } = await axiosInstance.get('/faculty');
      return Array.isArray(data?.faculty) ? data.faculty : [];
    } catch (error) {
      if (error?.response?.status === 404) {
        return [];
      }
      throw error;
    }
  },

  getFacultyById: async (id) => {
    const { data } = await axiosInstance.get(`/faculty/${id}`);
    return data?.faculty;
  },

  createFaculty: async (payload) => {
    const { data } = await axiosInstance.post('/faculty', payload);
    return data;
  },

  updateFaculty: async (id, payload) => {
    const { data } = await axiosInstance.put(`/faculty/${id}`, payload);
    return data;
  },

  deleteFaculty: async (id) => {
    const { data } = await axiosInstance.delete(`/faculty/${id}`);
    return data;
  },
};
