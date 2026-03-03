import api from './api';

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const verifyEmail = (token) => api.get(`/auth/verify/${token}`);
export const getProfile = () => api.get('/auth/profile');
export const updateProfile = (data) => api.put('/auth/profile', data, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const toggleWishlist = (productId) => api.put(`/auth/wishlist/${productId}`);