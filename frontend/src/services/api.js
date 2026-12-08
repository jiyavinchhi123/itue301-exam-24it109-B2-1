const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Custom error class carrying HTTP status for handling 401 and server errors cleanly.
 */
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Reusable fetch wrapper that injects the base URL, JSON headers,
 * and Bearer Authorization header when a token is provided.
 */
async function apiRequest(endpoint, { method = 'GET', token, body } = {}) {
  const headers = {};

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const message = data?.message || data?.error || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  return data;
}

/**
 * Register a new customer via POST /api/v1/auth/register.
 */
export async function registerUser({ name, email, password, phone }) {
  const data = await apiRequest('/api/v1/auth/register', {
    method: 'POST',
    body: { name, email, password, phone },
  });
  return data?.data || data;
}

/**
 * Authenticate a user via POST /api/v1/auth/login.
 */
export async function loginUser(email, password) {
  const data = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return data?.data || data;
}

/**
 * Fetch operational courier hubs for booking origin selection.
 */
export async function fetchHubs(token) {
  const data = await apiRequest('/api/v1/hubs', { token });
  if (Array.isArray(data)) return data;
  return data?.hubs || data?.data || [];
}

/**
 * Fetch parcels belonging to the authenticated customer.
 */
export async function fetchMyParcels(token) {
  const data = await apiRequest('/api/v1/parcels/my', { token });
  if (Array.isArray(data)) return data;
  return data?.parcels || data?.data || [];
}

/**
 * Create a new parcel booking. Server calculates authoritative charge and trackingId.
 */
export async function createParcel(token, payload) {
  const data = await apiRequest('/api/v1/parcels', {
    method: 'POST',
    token,
    body: payload,
  });
  return data?.parcel || data?.data || data;
}

/**
 * Cancel a booked parcel by its MongoDB _id.
 */
export async function cancelParcelById(token, parcelId) {
  const data = await apiRequest(`/api/v1/parcels/${parcelId}/cancel`, {
    method: 'PATCH',
    token,
  });
  return data?.parcel || data?.data || data;
}
