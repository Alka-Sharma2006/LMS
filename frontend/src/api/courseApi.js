import axiosInstance from './axiosInstance';

export const courseApi = {
  getAllCourses: async () => {
    const { data } = await axiosInstance.get('/courses');
    if (!Array.isArray(data?.courses)) {
      throw new Error('The courses API returned an invalid response.');
    }
    return Array.from(
      new Map(data.courses.map((course) => [String(course._id), course])).values()
    );
  },

  getCourseById: async (id) => {
    const { data } = await axiosInstance.get(`/course/${id}`);
    return data?.course;
  },

  createCourse: async (payload) => {
    const { data } = await axiosInstance.post('/course', payload);
    return data;
  },

  updateCourse: async (id, payload) => {
    const { data } = await axiosInstance.put(`/course/${id}`, payload);
    return data;
  },

  deleteCourse: async (id) => {
    const { data } = await axiosInstance.delete(`/course/${id}`);
    return data;
  },
};
