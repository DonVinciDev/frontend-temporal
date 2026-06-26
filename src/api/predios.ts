import { api } from './client';

export const prediosApi = {
  list: () => api.get('/collect/bayer/predio'),
  create: (data: any) => api.post('/collect/bayer/predio', data),
  update: (id: number, data: any) => api.put(`/collect/bayer/predio/${id}`, data),
};