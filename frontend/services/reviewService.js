import { api, API_URL } from './apiClient';
import { getStoredToken } from './authService';

const authHeader = (token) =>
  token
    ? {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    : undefined;

const resolveToken = async (token) => {
  const resolvedToken = token || (await getStoredToken());

  if (!resolvedToken) {
    const error = new Error('Please log in first');
    error.code = 'AUTH_REQUIRED';
    throw error;
  }

  return resolvedToken;
};

export const getApprovedReviewsByProduct = (productId) => {
  return api.get(`/api/reviews/product/${productId}`);
};

export const createReview = async (data, token) => {
  const resolvedToken = await resolveToken(token);
  return api.post('/api/reviews', data, authHeader(resolvedToken));
};

export const getPendingReviews = async (token) => {
  const resolvedToken = await resolveToken(token);
  return api.get('/api/reviews/pending', authHeader(resolvedToken));
};

export const getAllReviews = async (token) => {
  const resolvedToken = await resolveToken(token);
  return api.get('/api/reviews', authHeader(resolvedToken));
};

export const updateReviewStatus = async (reviewId, status, token) => {
  const resolvedToken = await resolveToken(token);
  return api.patch(`/api/reviews/${reviewId}/status`, { status }, authHeader(resolvedToken));
};

export { API_URL };
