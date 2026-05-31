import axios from 'axios';

const api = axios.create({
  baseURL: 'https://event-management-a0xf.onrender.com',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post('https://event-management-a0xf.onrender.com/api/auth/refresh', { refreshToken });
          localStorage.setItem('accessToken', data.data.tokens.accessToken);
          localStorage.setItem('refreshToken', data.data.tokens.refreshToken);
          original.headers.Authorization = `Bearer ${data.data.tokens.accessToken}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      } else {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  refresh: (data) => api.post('/api/auth/refresh', data),
  logout: (data) => api.post('/api/auth/logout', data),
  me: () => api.get('/api/auth/me'),
};

// Catalog
export const catalogApi = {
  getCategories: (params) => api.get('/api/catalog/event-categories', { params }),
  createCategory: (data) => api.post('/api/catalog/event-categories', data),
  getCategory: (id) => api.get(`/api/catalog/event-categories/${id}`),
  updateCategory: (id, data) => api.patch(`/api/catalog/event-categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/api/catalog/event-categories/${id}`),
  getVendorProfiles: (params) => api.get('/api/catalog/vendor-profiles', { params }),
  getVendorProfilesAdmin: (params) => api.get('/api/catalog/vendor-profiles/admin', { params }),
  getMyVendorProfile: () => api.get('/api/catalog/vendor-profiles/me'),
  createMyVendorProfile: (data) => api.post('/api/catalog/vendor-profiles/me', data),
  updateMyVendorProfile: (data) => api.patch('/api/catalog/vendor-profiles/me', data),
  updateVendorProfileStatus: (id, data) => api.patch(`/api/catalog/vendor-profiles/${id}/status`, data),
  getVendorProfile: (id) => api.get(`/api/catalog/vendor-profiles/${id}`),
  getServices: (params) => api.get('/api/catalog/vendor-services', { params }),
  getServicesAdmin: (params) => api.get('/api/catalog/vendor-services/admin', { params }),
  getMyServices: () => api.get('/api/catalog/vendor-services/me'),
  createMyService: (data) => api.post('/api/catalog/vendor-services/me', data),
  updateMyService: (id, data) => api.patch(`/api/catalog/vendor-services/me/${id}`, data),
  deleteMyService: (id) => api.delete(`/api/catalog/vendor-services/me/${id}`),
  getService: (id) => api.get(`/api/catalog/vendor-services/${id}`),
};

// Bookings
export const bookingApi = {
  createEventRequest: (data) => api.post('/api/bookings/event-requests', data),
  getMyEventRequests: (params) => api.get('/api/bookings/event-requests/me', { params }),
  getEventRequest: (id) => api.get(`/api/bookings/event-requests/${id}`),
  updateEventRequest: (id, data) => api.patch(`/api/bookings/event-requests/${id}`, data),
  createBooking: (eventRequestId, data) => api.post(`/api/bookings/event-requests/${eventRequestId}/bookings`, data),
  getMyBookings: (params) => api.get('/api/bookings/me', { params }),
  cancelBooking: (id, data) => api.patch(`/api/bookings/${id}/cancel`, data),
  getVendorBookings: (params) => api.get('/api/bookings/vendor', { params }),
  acceptBooking: (id, data) => api.patch(`/api/bookings/vendor/${id}/accept`, data),
  rejectBooking: (id, data) => api.patch(`/api/bookings/vendor/${id}/reject`, data),
  completeBooking: (id, data) => api.patch(`/api/bookings/vendor/${id}/complete`, data),
  adminGetEventRequests: (params) => api.get('/api/bookings/admin/event-requests', { params }),
  adminGetBookings: (params) => api.get('/api/bookings/admin/bookings', { params }),
};

// Recommendations
export const recommendationApi = {
  generate: (eventRequestId, data) => api.post(`/api/recommendations/event-request/${eventRequestId}`, data),
  getLatest: (eventRequestId) => api.get(`/api/recommendations/event-request/${eventRequestId}`),
};

// Chat
export const chatApi = {
  getMessages: (bookingId) => api.get(`/api/chats/bookings/${bookingId}/messages`),
  sendMessage: (bookingId, data) => api.post(`/api/chats/bookings/${bookingId}/messages`, data),
  adminGetMessages: (bookingId) => api.get(`/api/chats/admin/bookings/${bookingId}/messages`),
};

// Payments
export const paymentApi = {
  createPayment: (bookingId, data) => api.post(`/api/payments/bookings/${bookingId}`, data),
  getMyPayments: (params) => api.get('/api/payments/me', { params }),
  getMyPayment: (id) => api.get(`/api/payments/${id}`),
  getVendorPayments: (params) => api.get('/api/payments/vendor', { params }),
  adminGetPayments: (params) => api.get('/api/payments/admin', { params }),
  adminUpdatePaymentStatus: (id, data) => api.patch(`/api/payments/admin/${id}/status`, data),
};

// Reviews
export const reviewApi = {
  createReview: (bookingId, data) => api.post(`/api/reviews/bookings/${bookingId}`, data),
  getMyReviews: (params) => api.get('/api/reviews/me', { params }),
  getServiceReviews: (serviceId) => api.get(`/api/reviews/vendor-services/${serviceId}`),
  getVendorReviews: (params) => api.get('/api/reviews/vendor', { params }),
  adminGetReviews: (params) => api.get('/api/reviews/admin', { params }),
  adminUpdateReviewStatus: (id, data) => api.patch(`/api/reviews/admin/${id}/status`, data),
};

// Analytics
export const analyticsApi = {
  overview: () => api.get('/api/analytics/admin/overview'),
  bookings: () => api.get('/api/analytics/admin/bookings'),
  payments: () => api.get('/api/analytics/admin/payments'),
  reviews: () => api.get('/api/analytics/admin/reviews'),
  vendors: () => api.get('/api/analytics/admin/vendors'),
  categories: () => api.get('/api/analytics/admin/categories'),
};

export default api;
