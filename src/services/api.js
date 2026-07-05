const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5000/api");

const getHeaders = (token) => {
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

// Auth API
export const authAPI = {
  register: (data) =>
    fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  login: (data) => {
    console.log(data); //this is the file which connect with backend
    return fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(data),
    }).then((res) => res.json());
  }, //is .then give promise?

  getMe: (token) =>
    fetch(`${API_URL}/auth/me`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),
};

// Users API (Profile & KYC)
export const usersAPI = {
  getProfile: (token) =>
    fetch(`${API_URL}/users/profile`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  updateProfile: (data, token) =>
    fetch(`${API_URL}/users/profile`, {
      method: "PUT",
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  submitKYC: (data, token) =>
    fetch(`${API_URL}/users/kyc`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then((res) => res.json()),
};

// Parking Slots API
export const parkingSlotsAPI = {
  getAll: (query = {}) => {
    const params = new URLSearchParams();
    Object.keys(query).forEach((key) => {
      if (
        query[key] !== undefined &&
        query[key] !== null &&
        query[key] !== ""
      ) {
        params.append(key, query[key]);
      }
    });
    return fetch(`${API_URL}/parking-slots?${params}`).then((res) =>
      res.json(),
    );
  },

  getById: (id) =>
    fetch(`${API_URL}/parking-slots/${id}`).then((res) => res.json()),

  create: (data, token) =>
    fetch(`${API_URL}/parking-slots`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  update: (id, data, token) =>
    fetch(`${API_URL}/parking-slots/${id}`, {
      method: "PUT",
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  getOwnerSlots: (token) =>
    fetch(`${API_URL}/parking-slots/owner/slots`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  getPendingSlots: (token) =>
    fetch(`${API_URL}/parking-slots/admin/pending`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  approve: (id, token) =>
    fetch(`${API_URL}/parking-slots/${id}/approve`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  reject: (id, token) =>
    fetch(`${API_URL}/parking-slots/${id}/reject`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  blockDates: (id, dates, token) =>
    fetch(`${API_URL}/parking-slots/${id}/block-dates`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify({ dates }),
    }).then((res) => res.json()),

  addReview: (id, data, token) =>
    fetch(`${API_URL}/parking-slots/${id}/reviews`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then((res) => res.json()),
};

// Bookings API
export const bookingsAPI = {
  create: (data, token) =>
    fetch(`${API_URL}/bookings`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  getUserBookings: (token) =>
    fetch(`${API_URL}/bookings/user/bookings`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  getById: (id, token) =>
    fetch(`${API_URL}/bookings/${id}`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  updateStatus: (id, status, token) =>
    fetch(`${API_URL}/bookings/${id}/status`, {
      method: "PUT",
      headers: getHeaders(token),
      body: JSON.stringify({ status }),
    }).then((res) => res.json()),

  confirmPayment: (id, data, token) =>
    fetch(`${API_URL}/bookings/${id}/confirm-payment`, {
      method: "PUT",
      headers: getHeaders(token),
      body: JSON.stringify(data),
    }).then((res) => res.json()),

  getOwnerBookings: (token) =>
    fetch(`${API_URL}/bookings/owner/all`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  getAdminBookings: (token) =>
    fetch(`${API_URL}/bookings/admin/all`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  cancel: (id, token) =>
    fetch(`${API_URL}/bookings/${id}/cancel`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  initiatePayment: (id, gateway, token) =>
    fetch(`${API_URL}/bookings/${id}/initiate-payment`, {
      method: "POST",
      headers: getHeaders(token),
      body: JSON.stringify({ gateway }),
    }).then((res) => res.json()),
};

// Admin API
export const adminAPI = {
  getUsers: (token) =>
    fetch(`${API_URL}/admin/users`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  toggleUserStatus: (id, token) =>
    fetch(`${API_URL}/admin/users/${id}/toggle-status`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  deleteUser: (id, token) =>
    fetch(`${API_URL}/admin/users/${id}`, {
      method: "DELETE",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  getPendingOwners: (token) =>
    fetch(`${API_URL}/admin/pending-owners`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  verifyOwner: (id, token) =>
    fetch(`${API_URL}/admin/verify-owner/${id}`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  rejectOwner: (id, token) =>
    fetch(`${API_URL}/admin/reject-owner/${id}`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  getPendingListings: (token) =>
    fetch(`${API_URL}/admin/pending-listings`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),

  verifyListing: (id, token) =>
    fetch(`${API_URL}/admin/verify-listing/${id}`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  rejectListing: (id, token) =>
    fetch(`${API_URL}/admin/reject-listing/${id}`, {
      method: "PUT",
      headers: getHeaders(token),
    }).then((res) => res.json()),

  getDashboardStats: (token) =>
    fetch(`${API_URL}/admin/dashboard/stats`, {
      headers: getHeaders(token),
    }).then((res) => res.json()),
};

export default {
  authAPI,
  usersAPI,
  parkingSlotsAPI,
  bookingsAPI,
  adminAPI,
};
