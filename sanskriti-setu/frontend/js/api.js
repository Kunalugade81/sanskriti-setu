// Thin fetch wrapper around the Sanskriti-Setu backend (see /backend).
// Change API_BASE if the backend runs somewhere other than localhost:5000.
const API_BASE = 'http://localhost:5000/api';

const Api = {
  token: localStorage.getItem('ss_token') || null,

  setToken(token) {
    this.token = token;
    if (token) localStorage.setItem('ss_token', token);
    else localStorage.removeItem('ss_token');
  },

  async request(path, { method = 'GET', body, auth = false } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && this.token) headers.Authorization = `Bearer ${this.token}`;

    let res;
    try {
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (err) {
      throw new Error(
        'Could not reach the backend. Is the API running (npm start in /backend)?'
      );
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
    return data;
  },

  // ---- Auth ----
  signup: (payload) => Api.request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => Api.request('/auth/login', { method: 'POST', body: payload }),
  me: () => Api.request('/auth/me', { auth: true }),
  switchRole: (role) => Api.request('/auth/switch-role', { method: 'POST', body: { role }, auth: true }),
  updateProfile: (payload) => Api.request('/auth/me', { method: 'PUT', body: payload, auth: true }),

  // ---- Catalogues ----
  getHotels: (q = '') => Api.request(`/hotels${q}`),
  getHotel: (id) => Api.request(`/hotels/${encodeURIComponent(id)}`),
  myHotels: () => Api.request('/hotels/mine', { auth: true }),
  createHotel: (payload) => Api.request('/hotels', { method: 'POST', body: payload, auth: true }),
  updateHotel: (id, payload) => Api.request(`/hotels/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteHotel: (id) => Api.request(`/hotels/${id}`, { method: 'DELETE', auth: true }),
  getCultureStays: (q = '') => Api.request(`/culture-stays${q}`),
  getCultureStay: (id) => Api.request(`/culture-stays/${encodeURIComponent(id)}`),
  myCultureStays: () => Api.request('/culture-stays/mine', { auth: true }),
  createCultureStay: (payload) => Api.request('/culture-stays', { method: 'POST', body: payload, auth: true }),
  updateCultureStay: (id, payload) => Api.request(`/culture-stays/${id}`, { method: 'PUT', body: payload, auth: true }),
  deleteCultureStay: (id) => Api.request(`/culture-stays/${id}`, { method: 'DELETE', auth: true }),
  getUtsav: (q = '') => Api.request(`/utsav${q}`),
  getUtsavItem: (id) => Api.request(`/utsav/${encodeURIComponent(id)}`),
  getCrafts: (q = '') => Api.request(`/crafts${q}`),
  getCraft: (id) => Api.request(`/crafts/${encodeURIComponent(id)}`),
  getHiddenIndia: (q = '') => Api.request(`/hidden-india${q}`),
  getHiddenIndiaItem: (id) => Api.request(`/hidden-india/${encodeURIComponent(id)}`),
  searchPlaces: (q) => Api.request(`/places/search?q=${encodeURIComponent(q)}`),

  // ---- Bookings ----
  createBooking: (payload) => Api.request('/bookings', { method: 'POST', body: payload, auth: true }),
  myBookings: () => Api.request('/bookings/me', { auth: true }),
  cancelBooking: (id) => Api.request(`/bookings/${id}/cancel`, { method: 'PUT', auth: true }),
  ownerDashboard: () => Api.request('/owner/dashboard', { auth: true }),
  ownerReservations: () => Api.request('/owner/reservations', { auth: true }),
  ownerRewards: () => Api.request('/owner/rewards', { auth: true }),

  // ---- Green Points ----
  myGreenPoints: () => Api.request('/green-points/me', { auth: true }),
  redeemGreenPoints: (payload) => Api.request('/green-points/redeem', { method: 'POST', body: payload, auth: true }),

  // ---- Kawach ----
  getEmergencyContacts: () => Api.request('/kawach/contacts'),
  raiseSos: (payload) => Api.request('/kawach/sos', { method: 'POST', body: payload, auth: true }),

  // ---- Atithi AI ----
  askAtithi: (message) => Api.request('/atithi/ask', { method: 'POST', body: { message }, auth: true }),
  atithiHistory: () => Api.request('/atithi/history', { auth: true }),

  // ---- Heritage Lens ----
  scanHeritage: (hint) => Api.request('/heritage/scan', { method: 'POST', body: { hint } }),
};
