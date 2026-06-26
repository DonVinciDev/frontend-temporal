import { api } from './client';

export const authApi = {
  signin: (user: string, password: string) =>
    api.post('/collect/bayer/signin', { user, password }),
};