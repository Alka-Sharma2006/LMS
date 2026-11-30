import axiosInstance from './axiosInstance';

export const authApi = {
  loginStudent: async (credentials) => {
    const { data } = await axiosInstance.post('/login', credentials);
    return data;
  },

  loginFaculty: async (credentials) => {
    const { data } = await axiosInstance.post('/faculty-login', credentials);
    return data;
  },

  getCurrentUser: async () => {
    const { data } = await axiosInstance.get('/me');
    return data;
  },

  logout: async () => {
    const { data } = await axiosInstance.post('/logout');
    return data;
  },

  updateStudentSelfProfile: async (payload) => {
    const { data } = await axiosInstance.put('/me', payload);
    return data;
  },
};
