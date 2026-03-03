import api from './api';

export const getServices = (params) => api.get('/gigs', { params });
export const getService = (id) => api.get(`/gigs/${id}`);
export const createService = (data) => api.post('/gigs', data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const addReview = (id, data) => api.post(`/gigs/${id}/review`, data);
export const deleteService = (id) => api.delete(`/gigs/${id}`);