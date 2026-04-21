export function parseApiError(error, fallback = 'Something went wrong') {
  if (error?.response?.data?.error) return error.response.data.error;
  if (typeof error?.response?.data === 'string' && error.response.data.trim()) {
    return `Server error (${error.response.status || 500})`;
  }
  if (error?.message) return error.message;
  return fallback;
}
