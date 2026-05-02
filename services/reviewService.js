import axios from 'axios';

// Update this to your backend URL. For Android emulator, 10.0.2.2 maps to localhost.
export const baseURL = 'http://10.0.2.2:5000/api';

const api = axios.create({
  baseURL,
  timeout: 10000,
});

// Reusable auth config to pass JWT in Authorization header.
const getAuthConfig = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const createReview = (reviewData, token) => {
  return api.post('/reviews', reviewData, getAuthConfig(token));
};

export const getApprovedReviewsByProduct = (productId) => {
  return api.get(`/reviews/product/${productId}`);
};

export const updateReview = (reviewId, reviewData, token) => {
  return api.put(`/reviews/${reviewId}`, reviewData, getAuthConfig(token));
};

export const deleteReview = (reviewId, token) => {
  return api.delete(`/reviews/${reviewId}`, getAuthConfig(token));
};

export const updateReviewStatus = (reviewId, status, token) => {
  return api.patch(`/reviews/${reviewId}/status`, { status }, getAuthConfig(token));
};

/*
Usage example with JWT token:
const token = 'your_jwt_token';
await createReview({ product: productId, rating: 5, comment: 'Great!' }, token);
*/
