import api from './api';

export const fetchProfile = async () => {
  const response = await api.get('/profile');
  return response.data;
};

export const createProfile = async (payload) => {
  const response = await api.post('/profile', payload);
  return response.data;
};

export const updateProfile = async (payload) => {
  const response = await api.put('/profile', payload);
  return response.data;
};
