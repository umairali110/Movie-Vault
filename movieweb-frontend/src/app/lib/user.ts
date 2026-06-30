import api from './api';

export async function getMe() {
  const res = await api.get('/user/me');
  return res.data.data;
}

export async function updateProfile(name: string) {
  const res = await api.patch('/user/profile', { name });
  return res.data.data;
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const res = await api.patch('/user/password', { currentPassword, newPassword });
  return res.data.data;
}

export async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append('avatar', file);
  const res = await api.post('/user/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
}