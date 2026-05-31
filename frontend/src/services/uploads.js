import api, { endpoints } from './api';

export async function uploadImages(files, folder) {
  const validFiles = (files || []).filter((file) => file instanceof File);

  if (validFiles.length === 0) {
    return [];
  }

  const formData = new FormData();
  validFiles.forEach((file) => formData.append('files', file));
  if (folder) {
    formData.append('folder', folder);
  }

  const response = await api.post(endpoints.uploads.images, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data || [];
}
