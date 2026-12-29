// ---------------------------------------------------------------------
// Sanskriti-Setu frontend - single-page app, no build step required.
// Just open index.html (with the backend running) or serve the
// /frontend folder with any static server.
// ---------------------------------------------------------------------

const State = {
  user: JSON.parse(localStorage.getItem('ss_user') || 'null'),
  selectedRole: 'tourist',
  chatLog: [],
  chatLoaded: false,
  lastHeritageResult: null,
  heritagePhotoUrl: null,
  heritagePhotoName: '',
  selectedListing: null,
  selectedCatalogueItem: null,
  listingDetailError: '',
  editingOwnerListingId: null,
  routeHistory: [],
  lastRoute: null,
  navigatingBack: false,
  skipRouteHistoryOnce: false,
  catalogueRequestIds: {},
  catalogueItems: {},
  catalogueFilters: {},
  searchRequestId: 0,
  searchTimer: null,
  globalSearchQuery: '',
  globalWorldSearchQuery: '',
  pendingCatalogueSearch: null,
  selectedPlace: null,
  searchPlaceRequestId: 0,
  atithiPlaces: [],
  atithiThinking: false,
  theme: localStorage.getItem('ss_theme') || 'light',
};

function applyTheme(theme) {
  State.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = State.theme;
  localStorage.setItem('ss_theme', State.theme);
}

function toggleTheme() {
  applyTheme(State.theme === 'dark' ? 'light' : 'dark');
  render();
}

function setUser(user) {
  if (State.user?._id !== user?._id) {
    State.chatLog = [];
    State.chatLoaded = false;
  }
  State.user = user;
  localStorage.setItem('ss_user', JSON.stringify(user));
}
function logout() {
  Api.setToken(null);
  localStorage.removeItem('ss_user');
  State.user = null;
  State.chatLog = [];
  State.chatLoaded = false;
  State.routeHistory = [];
  State.skipRouteHistoryOnce = true;
  location.hash = '#/role';
}
function isLoggedIn() { return !!Api.token && !!State.user; }

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

function getSavedPlaces() {
  if (!State.user) return [];
  try {
    return JSON.parse(localStorage.getItem(`ss_saved_${State.user._id}`) || '[]');
  } catch (err) {
    console.error('Could not read saved places:', err);
    return [];
  }
}

function setSavedPlaces(places) {
  if (!State.user) return;
  localStorage.setItem(`ss_saved_${State.user._id}`, JSON.stringify(places));
}

function toggleSavedPlace(place) {
  const saved = getSavedPlaces();
  const key = `${place.type}:${place.id}`;
  const exists = saved.some((item) => `${item.type}:${item.id}` === key);
  setSavedPlaces(exists ? saved.filter((item) => `${item.type}:${item.id}` !== key) : [place, ...saved]);
  toast(exists ? 'Removed from saved places' : 'Place saved to your profile');
  if (['#/profile/saved', '#/heritage'].includes(location.hash)) render();
}

function toggleSavedPlaceEncoded(value) {
  try {
    toggleSavedPlace(JSON.parse(decodeURIComponent(value)));
  } catch (err) {
    toast('Could not update saved places');
  }
}

function openMap(locationName) {
  window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationName)}`, '_blank', 'noopener');
}

function openMapEncoded(value) {
  openMap(decodeURIComponent(value));
}

async function shareContent(title, text, url = location.href) {
  try {
    if (navigator.share) await navigator.share({ title, text, url });
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${text} ${url}`);
      toast('Link copied to clipboard');
    } else {
      toast('Sharing is not supported in this browser.');
    }
  } catch (err) {
    if (err.name !== 'AbortError') toast(`Could not share: ${err.message}`);
  }
}

function shareEncoded(value) {
  const { title, text, url } = JSON.parse(decodeURIComponent(value));
  return shareContent(title, text, url);
}

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.getElementById('app').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function initials(name = '') {
  return name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'U';
}

function goBack() {
  const current = location.hash || '#/role';
  let target = State.routeHistory.pop();
  while (target === current) target = State.routeHistory.pop();
  if (!target || !ROUTES[target]) {
    target = current === '#/login' || current === '#/signup' ? '#/role' : '#/home';
  }
  State.navigatingBack = true;
  location.hash = target;
}

// ---------------------------------------------------------------------
// Shared chrome: top bar + bottom nav
// ---------------------------------------------------------------------
function topbar(title, opts = {}) {
  const showBack = location.hash !== '#/home';
  return `
    <div class="topbar">
      ${showBack
        ? '<button class="back-button" aria-label="Go back" onclick="goBack()">‹</button>'
        : '<span class="back-spacer" aria-hidden="true"></span>'}
      <div class="brand"><span class="emoji">🛕</span> ${escapeHtml(title || 'Sanskriti-Setu')}</div>
      <button class="theme-toggle" aria-label="Switch to ${State.theme === 'dark' ? 'light' : 'dark'} theme" title="Switch theme" onclick="toggleTheme()">${State.theme === 'dark' ? '☀️' : '🌙'}</button>
      ${
        isLoggedIn()
          ? `<button class="avatar avatar-button" aria-label="Open profile" onclick="location.hash='#/profile'">${initials(State.user.fullName)}</button>`
          : ''
      }
    </div>`;
}

const NAV_ITEMS = [
  { route: '#/home', icon: '🏠', label: 'Home', roles: ['tourist', 'hotel_owner', 'homestay_owner'] },
  { route: '#/search', icon: '🔍', label: 'Explore', roles: ['tourist'] },
  { route: '#/bookings', icon: '🧳', label: 'Bookings', roles: ['tourist'] },
  { route: '#/profile', icon: '👤', label: 'Profile', roles: ['tourist', 'hotel_owner', 'homestay_owner'] },
  { route: '#/help', icon: '❓', label: 'Help', roles: ['tourist'] },
  { route: '#/owner/reservations', icon: '📅', label: 'Reservations', roles: ['hotel_owner', 'homestay_owner'] },
  { route: '#/owner/rewards', icon: '⭐', label: 'Rewards', roles: ['hotel_owner', 'homestay_owner'] },
];

function bottomnav(active) {
  const items = NAV_ITEMS.filter((item) => !State.user || item.roles.includes(State.user.role));
  return `
    <div class="bottomnav">
      ${items.map(
        (n) => `
        <button class="${active === n.route ? 'active' : ''}" onclick="location.hash='${n.route}'">
          <span class="nav-icon">${n.icon}</span>${n.route === '#/home' && State.user?.role !== 'tourist' ? 'Dashboard' : n.label}
        </button>`
      ).join('')}
    </div>`;
}

function shell(innerHtml, { title, active, showNav = true } = {}) {
  return `${topbar(title)}<div class="screen">${innerHtml}</div>${showNav ? bottomnav(active) : ''}`;
}

// ---------------------------------------------------------------------
// 1. Role Selection
// ---------------------------------------------------------------------
function viewRole() {
  const roles = [
    { id: 'tourist', icon: '🧭', title: 'Tourist / User', sub: 'Explore • Plan • Book' },
    { id: 'hotel_owner', icon: '🏨', title: 'Hotel Owner', sub: 'List Your Hotel • Grow Your Business' },
    { id: 'homestay_owner', icon: '🏡', title: 'Local Homestay Owner', sub: 'Showcase Your Stay • Earn & Grow' },
  ];
  return `
    <div class="screen" style="padding-top:40px;">
      <div style="text-align:center;margin-bottom:24px;">
        <div style="font-size:44px;">🛕</div>
        <h1>Welcome to Sanskriti-Setu</h1>
        <p class="subtitle">Choose your role to continue</p>
      </div>
      ${roles
        .map(
          (r) => `
        <div class="role-card" onclick="selectRole('${r.id}')">
          <div class="icon">${r.icon}</div>
          <div><b>${r.title}</b><span>${r.sub}</span></div>
        </div>`
        )
        .join('')}
    </div>`;
}
function selectRole(role) {
  State.selectedRole = role;
  location.hash = '#/login';
}

// ---------------------------------------------------------------------
// 2. Login
// ---------------------------------------------------------------------
function viewLogin() {
  return `
    <div class="screen" style="padding-top:30px;">
      <h1>Welcome Back</h1>
      <p class="subtitle">Login to continue your journey</p>
      <form onsubmit="doLogin(event)">
      <div id="form-error"></div>
      <div class="field"><label>Email Address</label><input id="login-email" type="email" placeholder="Enter your email" /></div>
      <div class="field"><label>Password</label><input id="login-password" type="password" placeholder="Enter your password" /></div>
      <button class="btn btn-primary" type="submit">Login</button>
      <p class="form-note">Sign in with the email and password used to create your account.</p>
      </form>
      <p style="text-align:center;margin-top:16px;font-size:13.5px;">
        Don't have an account? <a href="#/signup">Sign Up</a>
      </p>
    </div>`;
}
async function doLogin(event) {
  event?.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errBox = document.getElementById('form-error');
  errBox.innerHTML = '';
  try {
    const { token, user } = await Api.login({ email, password });
    Api.setToken(token);
    setUser(user);
    State.routeHistory = [];
    State.skipRouteHistoryOnce = true;
    toast(`Welcome back, ${user.fullName.split(' ')[0]}!`);
    location.hash = '#/home';
  } catch (err) {
    errBox.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}

// ---------------------------------------------------------------------
// 3. Sign Up
// ---------------------------------------------------------------------
function viewSignup() {
  return `
    <div class="screen" style="padding-top:24px;">
      <h1>Create Your Account</h1>
      <p class="subtitle">Join Sanskriti-Setu as ${State.selectedRole.replace('_', ' ')}</p>
      <form onsubmit="doSignup(event)">
      <div id="form-error"></div>
      <div class="field"><label>Full Name</label><input id="su-name" placeholder="Enter your full name" /></div>
      <div class="field"><label>Email Address</label><input id="su-email" type="email" placeholder="Enter your email" /></div>
      <div class="field"><label>Password</label><input id="su-password" type="password" placeholder="Create a password" /></div>
      <div class="field"><label>Confirm Password</label><input id="su-confirm" type="password" placeholder="Confirm your password" /></div>
      <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;margin-bottom:16px;">
        <input type="checkbox" id="su-terms" /> I agree to Terms & Conditions
      </label>
      <button class="btn btn-primary" type="submit">Sign Up</button>
      </form>
      <p style="text-align:center;margin-top:16px;font-size:13.5px;">
        Already have an account? <a href="#/login">Sign In</a>
      </p>
    </div>`;
}
async function doSignup(event) {
  event?.preventDefault();
  const fullName = document.getElementById('su-name').value.trim();
  const email = document.getElementById('su-email').value.trim();
  const password = document.getElementById('su-password').value;
  const confirm = document.getElementById('su-confirm').value;
  const terms = document.getElementById('su-terms').checked;
  const errBox = document.getElementById('form-error');
  errBox.innerHTML = '';

  if (password !== confirm) return (errBox.innerHTML = `<p class="error-text">Passwords do not match</p>`);
  if (!terms) return (errBox.innerHTML = `<p class="error-text">Please accept the Terms & Conditions</p>`);

  try {
    const { token, user } = await Api.signup({ fullName, email, password, role: State.selectedRole });
    Api.setToken(token);
    setUser(user);
    State.routeHistory = [];
    State.skipRouteHistoryOnce = true;
    toast(`Warm Namaste, ${user.fullName.split(' ')[0]}!`);
    location.hash = '#/home';
  } catch (err) {
    errBox.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}

// ---------------------------------------------------------------------
// 4. Home
// ---------------------------------------------------------------------
function viewHome() {
  if (State.user?.role === 'hotel_owner' || State.user?.role === 'homestay_owner') {
    return viewOwnerHome();
  }
  const tiles = [
    { icon: '🧑\u200d🦱', label: 'Atithi Travel Buddy', route: '#/atithi' },
    { icon: '📸', label: 'Heritage Lens', route: '#/heritage' },
    { icon: '🏨', label: 'Luxury Hotels', route: '#/hotels' },
    { icon: '🏡', label: 'Culture Stay', route: '#/culturestay' },
    { icon: '🎭', label: 'Utsav', route: '#/utsav' },
    { icon: '🏺', label: 'Craft & Museums', route: '#/crafts' },
    { icon: '🧭', label: 'Hidden India', route: '#/hidden-india' },
    { icon: '🌿', label: 'Green Points', route: '#/green-points' },
    { icon: '🛡️', label: 'Kawach', route: '#/kawach' },
  ];
  const name = escapeHtml(isLoggedIn() ? State.user.fullName.split(' ')[0] : 'Traveller');
  return `
    <div class="hero">
      <p style="font-weight:700;">Warm Namaste</p>
      <h2>Namaste, ${name}! Welcome to Sanskriti-Setu</h2>
      <p>Explore the Soul of India.</p>
    </div>
    <div class="tile-grid">
      ${tiles
        .map(
          (t) => `
        <div class="tile" onclick="location.hash='${t.route}'">
          <div class="icon">${t.icon}</div>
          <div class="label">${t.label}</div>
        </div>`
        )
        .join('')}
    </div>`;
}

function viewOwnerHome() {
    const isHotelOwner = State.user.role === 'hotel_owner';
    const workspaceClass = isHotelOwner ? 'owner-workspace-hotel' : 'owner-workspace-homestay';
    return `
      <main class="owner-workspace ${workspaceClass}">
        <div class="hero owner-welcome">
          <p class="owner-eyebrow">${isHotelOwner ? '🏨 HOTEL PARTNER' : '🏡 LOCAL HOST'}</p>
          <h2>${isHotelOwner ? `Welcome, ${escapeHtml(State.user.fullName.split(' ')[0])}` : `Namaste, ${escapeHtml(State.user.fullName.split(' ')[0])}!`}</h2>
          <p>${isHotelOwner ? 'Manage your hotel business, guest reservations, and sustainable stays.' : 'Open your doors to travellers and share the little things that make your place home.'}</p>
        </div>
        ${!isHotelOwner ? `
          <section class="host-note">
            <span class="host-note-icon">🌿</span>
            <div><strong>Good hosting starts with a story</strong><p>Add your name, local experiences, and a warm description so guests know who they’ll meet.</p></div>
          </section>
        ` : ''}
        <div class="profile-stats owner-stats" id="owner-dashboard-stats">
          <div class="stat-card">${isHotelOwner ? 'Your listings' : 'Your stays'}<b>…</b></div>
          <div class="stat-card">${isHotelOwner ? 'Reservations' : 'Guest stays'}<b>…</b></div>
          <div class="stat-card">Host rewards<b>…</b></div>
        </div>
        <div class="owner-actions ${isHotelOwner ? '' : 'owner-actions-host'}">
          <button class="btn btn-sm btn-outline" onclick="location.hash='#/owner/reservations'">${isHotelOwner ? '📅 View reservations' : '🧳 See who’s staying'}</button>
          <button class="btn btn-sm btn-outline" onclick="location.hash='#/owner/rewards'">⭐ Host rewards</button>
        </div>
        <section class="owner-listing-section">
          <div class="owner-section-heading">
            <p class="owner-eyebrow">${isHotelOwner ? 'PROPERTY MANAGEMENT' : 'YOUR PLACE IN THE COMMUNITY'}</p>
            <h2>${isHotelOwner ? 'Your hotel listings' : 'Share your homestay'}</h2>
            <p>${isHotelOwner ? 'Keep your property details and sustainable-stay options up to date.' : 'A few details help travellers picture a stay with you.'}</p>
          </div>
          <form class="card owner-listing-form ${isHotelOwner ? 'hotel-listing-form' : 'homestay-listing-form'}" onsubmit="createOwnerListing(event)">
            <h3 class="card-title">${isHotelOwner ? 'Add a hotel listing' : 'Tell guests about your home'}</h3>
            <div class="field"><label for="listing-name">${isHotelOwner ? 'Hotel name' : 'Homestay name'}</label><input id="listing-name" required maxlength="100" placeholder="${isHotelOwner ? 'e.g. Heritage View Hotel' : 'e.g. Nani’s Courtyard Home'}" /></div>
            ${!isHotelOwner ? `<div class="field"><label for="listing-host">Your name as host <span class="required-mark">*</span></label><input id="listing-host" required maxlength="100" placeholder="What should guests call you?" /></div>` : ''}
            <div class="field"><label for="listing-location">Location</label><input id="listing-location" required maxlength="120" placeholder="City, State" /></div>
            <div class="field"><label for="listing-state">${isHotelOwner ? 'State / region' : 'State or local area'}</label><input id="listing-state" maxlength="60" placeholder="${isHotelOwner ? '' : 'e.g. Old town, near the lake'}" /></div>
            <div class="field"><label for="listing-price">${isHotelOwner ? 'Price per night' : 'Price per night (₹)'}</label><input id="listing-price" type="number" min="1" max="10000000" step="1" required /></div>
            <div class="field"><label for="listing-image">Cover image URL</label><input id="listing-image" type="url" maxlength="1000" placeholder="https://…" /></div>
            <div class="field"><label for="listing-gallery">More photo URLs</label><textarea id="listing-gallery" rows="2" maxlength="4000" placeholder="Add one image URL per line"></textarea><small class="field-hint">Optional. Add one direct image URL per line.</small></div>
            <div class="field"><label for="listing-videos">Video URLs</label><textarea id="listing-videos" rows="2" maxlength="4000" placeholder="Add one video URL per line"></textarea><small class="field-hint">Optional. Add direct MP4 or WebM video URLs.</small></div>
            ${
              isHotelOwner
                ? `<div class="field"><label for="listing-description">About this hotel</label><textarea id="listing-description" rows="3" maxlength="500" placeholder="Share what makes this stay special"></textarea></div>
                   <label class="check-field"><input id="listing-eco" type="checkbox" /> Eco-friendly stay</label>
                   <div class="field"><label for="listing-points">Green points per night</label><input id="listing-points" type="number" min="0" step="1" value="0" /></div>`
                : `<div class="field"><label for="listing-tags">Local experiences</label><input id="listing-tags" maxlength="240" placeholder="Home-cooked meals, village walk, pottery" /><small class="field-hint">Separate experiences with commas. Add up to 8.</small></div>
                   <div class="field"><label for="listing-description">A note for your guests <span class="required-mark">*</span></label><textarea id="listing-description" rows="4" required maxlength="500" placeholder="Tell guests about your home, your neighbourhood, or a favourite local tradition"></textarea></div>`
            }
            <div id="listing-error"></div>
            <button id="listing-submit" class="btn btn-primary" type="submit">${isHotelOwner ? 'Publish hotel listing' : 'Share my homestay'}</button>
            <button id="listing-cancel-edit" class="btn btn-outline" type="button" style="display:none;margin-top:8px;" onclick="clearOwnerListingEdit()">Cancel edit</button>
          </form>
        </section>
        <section class="owner-listings-section">
          <div class="owner-section-heading">
            <p class="owner-eyebrow">${isHotelOwner ? 'YOUR PROPERTIES' : 'YOUR HOSTING JOURNEY'}</p>
            <h2>${isHotelOwner ? 'Manage listings' : 'Homes you’re sharing'}</h2>
          </div>
          <div id="owner-listings"><p class="empty-state">Loading your listings...</p></div>
        </section>
      </main>
    `;
}

async function loadOwnerDashboard() {
  const box = document.getElementById('owner-dashboard-stats');
  if (!box) return;
  try {
    const { summary } = await Api.ownerDashboard();
    box.innerHTML = `
      <div class="stat-card">${State.user.role === 'hotel_owner' ? 'Your listings' : 'Your stays'}<b>${summary.listingCount}</b></div>
      <div class="stat-card">${State.user.role === 'hotel_owner' ? 'Reservations' : 'Guest stays'}<b>${summary.reservationCount}</b></div>
      <div class="stat-card">Host rewards <b>${summary.rewardPoints} pts</b></div>
    `;
  } catch (err) {
    box.innerHTML = `<p class="error-text">Could not load your business summary: ${escapeHtml(err.message)}</p>`;
  }
}

async function loadOwnerListings() {
    const box = document.getElementById('owner-listings');
    if (!box) return;
    try {
      const data = State.user.role === 'hotel_owner' ? await Api.myHotels() : await Api.myCultureStays();
      if (!data.items.length) {
        box.innerHTML = '<p class="empty-state">No listings yet. Publish your first listing above.</p>';
        return;
      }
      const isHomestay = State.user.role === 'homestay_owner';
      box.innerHTML = data.items.map((item) => `
        <article class="card owner-listing-card ${isHomestay ? 'homestay-listing-card' : 'hotel-listing-card'}">
          ${isHomestay ? '<div class="listing-kind">🏡 LOCAL HOMESTAY</div>' : ''}
          <div class="card-title">${escapeHtml(item.name)}</div>
          <p class="card-sub">${escapeHtml(item.location)}${item.state ? ` · ${escapeHtml(item.state)}` : ''}</p>
          ${isHomestay && item.hostName ? `<p class="host-card-name">Hosted by ${escapeHtml(item.hostName)}</p>` : ''}
          ${isHomestay && item.description ? `<p class="host-card-story">${escapeHtml(item.description)}</p>` : ''}
          ${isHomestay && item.tags?.length ? `<div class="host-experience-tags">${item.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
          <span class="price">₹${Number(item.pricePerNight).toLocaleString('en-IN')} / night</span>
          ${item.isEcoFriendly ? '<span class="badge badge-green">Eco-friendly</span>' : ''}
          <div class="card-actions">
            <button class="btn btn-sm btn-outline" onclick="editOwnerListingEncoded('${encodeURIComponent(JSON.stringify(item))}')">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteOwnerListing('${item._id}')">Delete</button>
          </div>
        </article>
      `).join('');
    } catch (err) {
      box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
}

function viewOwnerReservations() {
  const isHotelOwner = State.user.role === 'hotel_owner';
  return `
    <main class="owner-workspace ${isHotelOwner ? 'owner-workspace-hotel' : 'owner-workspace-homestay'} owner-reservations-workspace">
      <h1 style="font-size:19px;">${isHotelOwner ? 'Guest reservations' : 'Guests staying with you'}</h1>
      <p class="subtitle">${isHotelOwner ? 'Reservations for your hotel listings' : 'Get ready to welcome guests to your homestay'}</p>
      <p class="form-note">These are demo reservation requests. Payment and real-world availability are not connected.</p>
      <div id="owner-reservations"><p class="empty-state">Loading your reservations…</p></div>
    </main>
  `;
}

async function loadOwnerReservations() {
  const box = document.getElementById('owner-reservations');
  if (!box) return;
  try {
    const { reservations } = await Api.ownerReservations();
    box.innerHTML = reservations.length
      ? reservations.map((booking) => `
        <article class="card owner-reservation-card ${State.user.role === 'homestay_owner' ? 'homestay-reservation-card' : 'hotel-reservation-card'}">
          <div class="card-row">
            <div>
              <div class="card-title">${escapeHtml(booking.listingName)}</div>
              <p class="card-sub">${escapeHtml(booking.location)}</p>
            </div>
            <span class="badge ${booking.status === 'confirmed' ? 'badge-green' : ''}">${escapeHtml(booking.status)}</span>
          </div>
          <div class="summary-row"><span>${State.user.role === 'hotel_owner' ? 'Lead guest' : 'Guest'}</span><b>${escapeHtml(booking.contactName)}</b></div>
          <div class="summary-row"><span>Contact</span><span>${escapeHtml(booking.contactEmail)} · ${escapeHtml(booking.contactPhone)}</span></div>
          <div class="summary-row"><span>Stay</span><b>${new Date(booking.checkIn).toLocaleDateString()} – ${new Date(booking.checkOut).toLocaleDateString()}</b></div>
          <div class="summary-row"><span>${State.user.role === 'hotel_owner' ? 'Guests / rooms' : 'Travellers staying'}</span><b>${State.user.role === 'hotel_owner' ? `${booking.guests} / ${booking.rooms}` : booking.guests}</b></div>
          <div class="summary-row"><span>Demo estimate</span><b>₹${Number(booking.totalPrice).toLocaleString('en-IN')}</b></div>
          ${booking.specialRequests ? `<p class="card-sub">Guest note: ${escapeHtml(booking.specialRequests)}</p>` : ''}
        </article>
      `).join('')
      : '<p class="empty-state">No reservations for your listings yet. New demo reservation requests will appear here.</p>';
  } catch (err) {
    box.innerHTML = `<p class="error-text">Could not load reservations: ${escapeHtml(err.message)}</p>`;
  }
}

function viewOwnerRewards() {
  return `
    <h1 style="font-size:19px;">⭐ Host rewards</h1>
    <p class="subtitle">Recognition for helping travellers discover local stays</p>
    <div id="owner-rewards"><p class="empty-state">Loading your rewards…</p></div>
  `;
}

async function loadOwnerRewards() {
  const box = document.getElementById('owner-rewards');
  if (!box) return;
  try {
    const { total, history } = await Api.ownerRewards();
    box.innerHTML = `
      <div class="hero owner-reward-hero">
        <p style="font-weight:700;">Your host points</p>
        <h2>${total} points</h2>
        <p>Separate from tourist Green Points</p>
      </div>
      <div class="card">
        <div class="card-title">How host rewards work</div>
        <p class="card-sub">Earn a one-time welcome reward when you publish your first hotel or homestay listing. This prototype reward balance is separate from tourist Green Points and is not cash or a payment.</p>
      </div>
      <h2 class="section-title">Host reward history</h2>
      ${history.length ? history.map((reward) => `
        <div class="list-row">
          <div class="left"><span>⭐</span><div>${escapeHtml(reward.reason)}<div class="card-sub">${new Date(reward.createdAt).toLocaleDateString()}</div></div></div>
          <b class="reward-points">+${reward.points}</b>
        </div>
      `).join('') : '<p class="empty-state">Publish your first listing to earn your welcome reward.</p>'}
    `;
  } catch (err) {
    box.innerHTML = `<p class="error-text">Could not load host rewards: ${escapeHtml(err.message)}</p>`;
  }
}

async function createOwnerListing(event) {
    event.preventDefault();
    const isHotelOwner = State.user.role === 'hotel_owner';
    const errorBox = document.getElementById('listing-error');
    const payload = {
      name: document.getElementById('listing-name').value.trim(),
      location: document.getElementById('listing-location').value.trim(),
      state: document.getElementById('listing-state').value.trim(),
      pricePerNight: Number(document.getElementById('listing-price').value),
      imageUrl: document.getElementById('listing-image').value.trim(),
      imageUrls: document.getElementById('listing-gallery').value.split(/\r?\n/).map((url) => url.trim()).filter(Boolean),
      videoUrls: document.getElementById('listing-videos').value.split(/\r?\n/).map((url) => url.trim()).filter(Boolean),
    };
    if (isHotelOwner) {
      payload.description = document.getElementById('listing-description').value.trim();
      payload.isEcoFriendly = document.getElementById('listing-eco').checked;
      payload.type = payload.isEcoFriendly ? 'eco' : 'hotel';
      payload.ecoPointsPerNight = payload.isEcoFriendly
        ? Number(document.getElementById('listing-points').value || 0)
        : 0;
    } else {
      payload.description = document.getElementById('listing-description').value.trim();
      payload.hostName = document.getElementById('listing-host').value.trim();
      const tags = document.getElementById('listing-tags').value
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
      if (tags.length > 8 || tags.some((tag) => tag.length > 40)) {
        errorBox.innerHTML = '<p class="error-text">Add up to 8 local experiences, each 40 characters or fewer.</p>';
        return;
      }
      payload.tags = tags;
    }
    if ([payload.imageUrl, ...payload.imageUrls, ...payload.videoUrls].filter(Boolean).some((url) => !validMediaUrl(url))) {
      errorBox.innerHTML = '<p class="error-text">Photo and video links must start with http:// or https://.</p>';
      return;
    }
    errorBox.innerHTML = '';
    try {
      if (State.editingOwnerListingId) {
        if (isHotelOwner) await Api.updateHotel(State.editingOwnerListingId, payload);
        else await Api.updateCultureStay(State.editingOwnerListingId, payload);
        toast('Listing updated');
      } else {
        if (isHotelOwner) await Api.createHotel(payload);
        else await Api.createCultureStay(payload);
        toast('Listing published');
      }
      event.target.reset();
      State.editingOwnerListingId = null;
      document.getElementById('listing-submit').textContent = isHotelOwner ? 'Publish hotel listing' : 'Share my homestay';
      document.getElementById('listing-cancel-edit').style.display = 'none';
      await loadOwnerListings();
    } catch (err) {
      errorBox.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
}

function editOwnerListingEncoded(value) {
    const item = JSON.parse(decodeURIComponent(value));
    State.editingOwnerListingId = item._id;
    document.getElementById('listing-name').value = item.name || '';
    document.getElementById('listing-location').value = item.location || '';
    document.getElementById('listing-state').value = item.state || '';
    document.getElementById('listing-price').value = item.pricePerNight || '';
    document.getElementById('listing-image').value = item.imageUrl || '';
    document.getElementById('listing-gallery').value = (item.imageUrls || []).join('\n');
    document.getElementById('listing-videos').value = (item.videoUrls || []).join('\n');
    document.getElementById('listing-description').value = item.description || '';
    if (State.user.role === 'hotel_owner') {
      document.getElementById('listing-eco').checked = !!item.isEcoFriendly;
      document.getElementById('listing-points').value = item.ecoPointsPerNight || 0;
    } else {
      document.getElementById('listing-description').value = item.description || '';
      document.getElementById('listing-host').value = item.hostName || '';
      document.getElementById('listing-tags').value = (item.tags || []).join(', ');
    }
    document.getElementById('listing-submit').textContent = 'Save listing changes';
    document.getElementById('listing-cancel-edit').style.display = 'block';
    document.getElementById('listing-name').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function clearOwnerListingEdit() {
    State.editingOwnerListingId = null;
    const form = document.querySelector('#owner-listings')?.closest('.screen')?.querySelector('form');
    if (form) form.reset();
    const submit = document.getElementById('listing-submit');
    const cancel = document.getElementById('listing-cancel-edit');
    if (submit) submit.textContent = State.user.role === 'hotel_owner' ? 'Publish hotel listing' : 'Share my homestay';
    if (cancel) cancel.style.display = 'none';
}

async function deleteOwnerListing(id) {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    try {
      if (State.user.role === 'hotel_owner') await Api.deleteHotel(id);
      else await Api.deleteCultureStay(id);
      if (State.editingOwnerListingId === id) clearOwnerListingEdit();
      toast('Listing deleted');
      await loadOwnerListings();
    } catch (err) {
      toast(err.message);
    }
}

// ---------------------------------------------------------------------
// 5. Atithi Travel Buddy
// ---------------------------------------------------------------------
function viewAtithi() {
  const chips = ['Hey Atithi, how are you?', 'Plan a 3-day trip to Hampi', 'Plan a 5-day trip to Kyoto'];
  return `
    <div style="padding-bottom:0;">
      <h1 style="font-size:19px;">Atithi Travel Buddy</h1>
      <p class="subtitle">Your friendly, instant offline travel companion</p>
      <div id="chat-scroll" class="chat-scroll">
        ${
          State.chatLog.length
            ? State.chatLog.map((m) => `<div class="msg ${m.role === 'user' ? 'user' : 'bot'}">${escapeHtml(m.text)}</div>`).join('')
            : `<div class="msg bot">Hey! I’m Atithi, your travel buddy 😊 You can chat with me or tell me where you’re going and how many days you have. I’ll help you plan it using my built-in destination guide—no AI key or external AI service needed.</div>`
        }
        ${State.atithiThinking ? '<div class="msg bot typing-indicator">Atithi is thinking…</div>' : ''}
      </div>
      <div id="atithi-place-results">${renderPlaceCards(State.atithiPlaces)}</div>
      <div style="margin:10px 0;">
        ${chips.map((c) => `<span class="suggestion-chip" onclick="askAtithiQuick('${c}')">${c}</span>`).join('')}
      </div>
    </div>
    <div class="chat-input-bar">
      <input id="atithi-input" placeholder="Chat with Atithi..." onkeydown="if(event.key==='Enter')sendAtithi()" />
      <button onclick="sendAtithi()">➤</button>
    </div>`;
}
function askAtithiQuick(text) {
  document.getElementById('atithi-input').value = text;
  sendAtithi();
}
async function loadAtithiHistory() {
  if (!isLoggedIn() || State.chatLoaded) return;
  try {
    const { history } = await Api.atithiHistory();
    const visibleHistory = [];
    for (const entry of history) {
      if (
        entry.role === 'assistant'
        && /AI itinerary service isn’t connected|AI service isn’t connected|GEMINI_API_KEY|VERCEL_AI_GATEWAY_API_KEY|I can help plan heritage trips right now/i.test(entry.message)
      ) {
        if (visibleHistory[visibleHistory.length - 1]?.role === 'user') visibleHistory.pop();
        continue;
      }
      visibleHistory.push({ role: entry.role, text: entry.message });
    }
    State.chatLog = visibleHistory;
    State.chatLoaded = true;
    if (location.hash === '#/atithi') render();
  } catch (err) {
    toast(`Could not load chat history: ${err.message}`);
  }
}
async function sendAtithi() {
  if (!isLoggedIn()) {
    location.hash = '#/login';
    return;
  }
  if (State.atithiThinking) return;
  const input = document.getElementById('atithi-input');
  const text = input.value.trim();
  if (!text) return;
  State.chatLog.push({ role: 'user', text });
  State.atithiPlaces = [];
  State.atithiThinking = true;
  input.value = '';
  render();
  try {
    const { reply, places } = await Api.askAtithi(text);
    State.chatLog.push({ role: 'assistant', text: reply });
    State.atithiPlaces = places || [];
  } catch (err) {
    State.chatLog.push({ role: 'assistant', text: `Sorry, something went wrong: ${err.message}` });
  } finally {
    State.atithiThinking = false;
  }
  render();
  const scroll = document.getElementById('chat-scroll');
  if (scroll) scroll.scrollTop = scroll.scrollHeight;
}

function renderPlaceCards(places) {
  if (!places?.length) return '';
  return `
    <p class="section-title">Live destination matches</p>
    ${places.map((place) => `
      <button class="place-result-card" onclick="selectPlaceEncoded('${encodeURIComponent(JSON.stringify(place))}')">
        <span class="place-result-icon">📍</span>
        <span class="place-result-copy"><b>${escapeHtml(place.name)}</b><small>${escapeHtml(place.displayName)}</small></span>
        <span class="arrow">›</span>
      </button>
    `).join('')}
    <p class="attribution">Place data © OpenStreetMap contributors</p>
  `;
}

function selectPlaceEncoded(value) {
  State.selectedPlace = JSON.parse(decodeURIComponent(value));
  location.hash = '#/place';
}

function viewPlace() {
  const place = State.selectedPlace;
  if (!place) {
    return `<h1 style="font-size:19px;">Destination</h1><p class="empty-state">Search for a destination to view details and plan a trip.</p><button class="btn btn-primary" onclick="location.hash='#/search'">Search places</button>`;
  }
  const address = place.displayName || `${place.name}${place.country ? `, ${place.country}` : ''}`;
  const saved = getSavedPlaces().some((item) => item.type === 'WorldPlace' && item.id === place.id);
  return `
    <div class="place-hero">
      <span class="place-pin">📍</span>
      <p class="eyebrow">DESTINATION</p>
      <h1>${escapeHtml(place.name)}</h1>
      <p>${escapeHtml(address)}</p>
    </div>
    <div class="card place-facts">
      <div><span>Country</span><b>${escapeHtml(place.country || 'Not specified')}</b></div>
      <div><span>Coordinates</span><b>${Number(place.latitude).toFixed(4)}, ${Number(place.longitude).toFixed(4)}</b></div>
      ${place.category || place.type ? `<div><span>Place type</span><b>${escapeHtml([place.category, place.type].filter(Boolean).join(' · '))}</b></div>` : ''}
    </div>
    <div class="card">
      <div class="card-title">Plan your visit</div>
      <p class="card-sub">Choose your dates and group size; Atithi will prepare a trip-planning reply. This does not reserve accommodation.</p>
      <form onsubmit="planSelectedPlace(event)">
            <div class="field"><label for="trip-start">Arrival date <span class="required-mark">*</span></label><input id="trip-start" type="date" min="${new Date().toISOString().slice(0, 10)}" required onchange="setDateMinimum('trip-start','trip-end')" /></div>
        <div class="field"><label for="trip-end">Departure date <span class="required-mark">*</span></label><input id="trip-end" type="date" min="${new Date().toISOString().slice(0, 10)}" required /></div>
        <div class="field"><label for="trip-travelers">Travellers <span class="required-mark">*</span></label><input id="trip-travelers" type="number" min="1" max="20" value="2" required /></div>
        <div class="field"><label for="trip-interests">Interests (optional)</label><input id="trip-interests" maxlength="160" placeholder="Heritage, food, nature..." /></div>
        <div id="trip-plan-error"></div>
        <button class="btn btn-primary" type="submit">Ask Atithi to plan</button>
      </form>
    </div>
    <div id="trip-plan-result"></div>
    <div class="card">
      <div class="card-title">Book a stay</div>
      <p class="card-sub">Only listed Sanskriti-Setu hotels and culture stays have demo booking and price records.</p>
      <div class="card-actions">
        <button class="btn btn-sm btn-primary" onclick="openCatalogueSearchEncoded('hotels','${encodeURIComponent(place.name)}')">Search hotels</button>
        <button class="btn btn-sm btn-outline" onclick="openCatalogueSearchEncoded('culturestay','${encodeURIComponent(place.name)}')">Search culture stays</button>
      </div>
      <button class="btn-link" onclick="location.hash='#/hotels'">Browse all bookable stays</button>
    </div>
    <div class="card-actions">
      <button class="btn btn-sm btn-outline" onclick="openMapEncoded('${encodeURIComponent(address)}')">Open map</button>
      <button class="btn btn-sm btn-outline" onclick="toggleSavedPlaceEncoded('${encodeURIComponent(JSON.stringify({ id: place.id, type: 'WorldPlace', name: place.name, location: address }))}')">${saved ? '♥ Saved' : '♡ Save place'}</button>
      <button class="btn btn-sm btn-outline" onclick="shareEncoded('${encodeURIComponent(JSON.stringify({ title: place.name, text: address, url: place.mapUrl }))}')">Share</button>
    </div>
    <p class="attribution">Place data © OpenStreetMap contributors</p>
  `;
}

async function planSelectedPlace(event) {
  event.preventDefault();
  const place = State.selectedPlace;
  const start = document.getElementById('trip-start').value;
  const end = document.getElementById('trip-end').value;
  const result = document.getElementById('trip-plan-result');
  const error = document.getElementById('trip-plan-error');
  if (new Date(end) <= new Date(start)) {
    error.innerHTML = '<p class="error-text">Departure must be after arrival.</p>';
    return;
  }
  const travelers = Number(document.getElementById('trip-travelers').value);
  const interests = document.getElementById('trip-interests').value.trim();
  const prompt = `Plan a trip to ${place.displayName || place.name} from ${start} to ${end} for ${travelers} traveller(s). ${interests ? `Interests: ${interests}.` : ''} Give a practical itinerary and mention what details need to be verified.`;
  error.innerHTML = '';
  result.innerHTML = '<div class="card"><p class="empty-state">Atithi is planning your trip…</p></div>';
  try {
    const { reply, places } = await Api.askAtithi(prompt);
    State.chatLog.push({ role: 'user', text: prompt }, { role: 'assistant', text: reply });
    result.innerHTML = `<div class="card"><div class="card-title">Atithi itinerary suggestion</div><p class="itinerary-reply">${escapeHtml(reply)}</p>${renderPlaceCards(places)}</div><a class="btn btn-outline" href="#/atithi">Continue in Atithi chat</a>`;
  } catch (err) {
    result.innerHTML = '';
    error.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}

function setDateMinimum(startId, endId) {
  const start = document.getElementById(startId)?.value;
  const end = document.getElementById(endId);
  if (start && end) {
    end.min = new Date(new Date(`${start}T00:00:00`).getTime() + 86400000).toISOString().slice(0, 10);
  }
}

// ---------------------------------------------------------------------
// 6. Heritage Lens
// ---------------------------------------------------------------------
function viewHeritage() {
  const r = State.lastHeritageResult;
  const isSaved = r && getSavedPlaces().some((place) => place.type === 'HeritageSite' && place.id === String(r._id || r.name));
  return `
    <div class="heritage-heading">
      <div><h1>📸 Heritage Lens</h1><p class="subtitle">Discover History with Your Camera</p></div>
      <button class="btn btn-sm btn-outline" type="button" onclick="scanAgain()">↻ Refresh</button>
    </div>
    ${
      r
        ? `
      ${State.heritagePhotoUrl
        ? `<img class="heritage-preview" src="${State.heritagePhotoUrl}" alt="Selected heritage photo" />`
        : '<div class="card-img" style="font-size:44px;">🏛️</div>'}
      <div class="card-title" style="font-size:17px;">${escapeHtml(r.name)}</div>
      <p class="card-sub">${escapeHtml(r.location)} ${r.builtCentury ? '· ' + escapeHtml(r.builtCentury) : ''}</p>
      <p class="rating">⭐ ${r.rating} (${(r.reviewCount / 1000).toFixed(1)}K reviews)</p>
      <p style="font-size:13.5px;line-height:1.5;">${escapeHtml(r.summary)}</p>
      ${(r.funFacts || []).map((f) => `<p style="font-size:12.5px;color:var(--muted);">• ${escapeHtml(f)}</p>`).join('')}
      <p style="font-size:11px;color:var(--muted);margin-top:8px;">${escapeHtml(r.note || '')}</p>
      <div class="tile-grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:14px;">
        <button class="tile" onclick="openMapEncoded('${encodeURIComponent(r.location)}')"><span class="icon">🧭</span><span class="label">Direction</span></button>
        <button class="tile" onclick="shareEncoded('${encodeURIComponent(JSON.stringify({ title: r.name, text: r.location }))}')"><span class="icon">🔗</span><span class="label">Share</span></button>
        <button class="tile" onclick="toggleSavedPlaceEncoded('${encodeURIComponent(JSON.stringify({ id: String(r._id || r.name), type: 'HeritageSite', name: r.name, location: r.location }))}')"><span class="icon">❤️</span><span class="label">${isSaved ? 'Saved' : 'Save'}</span></button>
      </div>
      <button class="btn btn-outline" style="margin-top:14px;" onclick="scanAgain()">Scan Another Monument</button>
      `
        : `
      <div class="card-img" style="font-size:52px;">📷</div>
      <p style="text-align:center;color:var(--muted);font-size:13px;margin-bottom:16px;">
        Take a photo or upload one. The demo displays your photo, but does not analyze it; use a monument name for the curated lookup.
      </p>
      <div class="photo-actions">
        <button class="btn btn-outline" onclick="chooseHeritageImage('camera')">📷 Take photo</button>
        <button class="btn btn-outline" onclick="chooseHeritageImage('upload')">🖼️ Upload image</button>
      </div>
      <input id="heritage-camera" class="visually-hidden" type="file" accept="image/*" capture="environment" tabindex="-1" aria-hidden="true" onchange="handleHeritageImage(this)" />
      <input id="heritage-upload" class="visually-hidden" type="file" accept="image/*" tabindex="-1" aria-hidden="true" onchange="handleHeritageImage(this)" />
      ${
        State.heritagePhotoUrl
          ? `<img class="heritage-preview" src="${State.heritagePhotoUrl}" alt="Selected heritage photo" /><p class="card-sub">Selected: ${escapeHtml(State.heritagePhotoName)} · Photo stays on this device.</p>`
          : ''
      }
      <div class="field"><label for="heritage-hint">Monument name (demo lookup)</label><input id="heritage-hint" placeholder="e.g. Vittala Temple" /></div>
      <button class="btn btn-primary" onclick="scanHeritage()">Scan Monument</button>
      `
    }
  `;
}
async function scanHeritage() {
  const hint = document.getElementById('heritage-hint')?.value.trim();
  try {
    const { site, note } = await Api.scanHeritage(hint);
    const photoNote = State.heritagePhotoName
      ? ' The selected image is preview-only and was not analyzed.'
      : '';
    State.lastHeritageResult = { ...site, note: `${note}${photoNote}` };
    render();
  } catch (err) {
    toast(err.message);
  }
}

function chooseHeritageImage(mode) {
  const input = document.getElementById(mode === 'camera' ? 'heritage-camera' : 'heritage-upload');
  if (input) input.click();
}

function handleHeritageImage(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    toast('Choose an image file');
    input.value = '';
    return;
  }
  if (file.size > 10 * 1024 * 1024) {
    toast('Image must be 10 MB or smaller');
    input.value = '';
    return;
  }
  if (State.heritagePhotoUrl) URL.revokeObjectURL(State.heritagePhotoUrl);
  State.heritagePhotoUrl = URL.createObjectURL(file);
  State.heritagePhotoName = file.name;
  render();
}

function scanAgain() {
  State.lastHeritageResult = null;
  clearHeritagePhoto();
  render();
}

function clearHeritagePhoto() {
  if (State.heritagePhotoUrl) URL.revokeObjectURL(State.heritagePhotoUrl);
  State.heritagePhotoUrl = null;
  State.heritagePhotoName = '';
}

function clearHeritageLens() {
  State.lastHeritageResult = null;
  clearHeritagePhoto();
}

// ---------------------------------------------------------------------
// Generic catalogue screen builder (Hotels / Culture Stay / Utsav / Crafts / Hidden India)
// ---------------------------------------------------------------------
function catalogueView(cfg) {
  const searchTerm = State.pendingCatalogueSearch?.key === cfg.key ? State.pendingCatalogueSearch.query : '';
  return `
    <h1 style="font-size:19px;">${cfg.icon} ${escapeHtml(cfg.title)}</h1>
    <p class="subtitle">${escapeHtml(cfg.subtitle)}</p>
    <div class="search-bar">
      🔍 <input id="cat-search" value="${escapeHtml(searchTerm)}" maxlength="120" placeholder="Search ${escapeHtml(cfg.title.toLowerCase())}, location..." oninput="loadCatalogue('${cfg.key}')" />
    </div>
    <div id="cat-filters"><p class="empty-state">Loading filters…</p></div>
    <div id="cat-results"><p class="empty-state">Loading...</p></div>
  `;
}

const CATALOGUES = {
  hotels: { title: 'Luxury Hotels', icon: '🏨', subtitle: 'Comfort Meets Culture', fetch: (q) => Api.getHotels(q), field: 'items', priceLabel: '/ night' },
  culturestay: { title: 'Culture Stay', icon: '🏡', subtitle: 'Live Local, Experience Real India', fetch: (q) => Api.getCultureStays(q), field: 'items', priceLabel: '/ night' },
  utsav: { title: 'Utsav', icon: '🎭', subtitle: 'Festivals, Jatras & Cultural Events', fetch: (q) => Api.getUtsav(q), field: 'items' },
  crafts: { title: 'Craft, Art & Museums', icon: '🏺', subtitle: 'Meet the Artisans, Explore Heritage', fetch: (q) => Api.getCrafts(q), field: 'items' },
  'hidden-india': { title: 'Hidden India', icon: '🧭', subtitle: 'Discover India Beyond the Usual', fetch: (q) => Api.getHiddenIndia(q), field: 'items' },
};

const CATALOGUE_FACETS = {
  hotels: { field: 'type', label: 'Stay style' },
  culturestay: { field: 'tags', label: 'Local experience' },
  utsav: { field: 'category', label: 'Event type' },
  crafts: { field: 'category', label: 'Collection' },
  'hidden-india': { field: 'region', label: 'Region' },
};

function getCatalogueFilterState(key) {
  if (!State.catalogueFilters[key]) State.catalogueFilters[key] = {};
  return State.catalogueFilters[key];
}

function catalogueFilterOptions(items, field) {
  const values = items.flatMap((item) => {
    if (field === 'location') return [item.location, item.state];
    if (field === 'amenities' || field === 'tags') return item[field] || [];
    if (field === 'type') return [item.type || (item.isEcoFriendly ? 'eco' : 'hotel')];
    if (field === 'region') return [item.region || item.state];
    return [item[field]];
  });
  return [...new Set(values.filter(Boolean).map(String))].sort((a, b) => a.localeCompare(b));
}

function catalogueOptionLabel(key, field, value) {
  if (key === 'hotels' && field === 'type') {
    return { hotel: 'Hotel', luxury: 'Luxury', eco: 'Eco-friendly' }[value] || value;
  }
  return value;
}

function catalogueSelect(key, id, label, selected, options, placeholder, field) {
  const choices = options.map((option) => typeof option === 'string'
    ? { value: option, label: catalogueOptionLabel(key, field, option) }
    : option);
  return `
    <div class="field">
      <label for="${id}">${escapeHtml(label)}</label>
      <select id="${id}" class="form-select" onchange="updateCatalogueFilters('${key}')">
        <option value="">${escapeHtml(placeholder)}</option>
        ${choices.map((option) => `<option value="${escapeHtml(option.value)}" ${selected === option.value ? 'selected' : ''}>${escapeHtml(option.label)}</option>`).join('')}
      </select>
    </div>
  `;
}

function renderCatalogueFilters(key, items) {
  const cfg = CATALOGUES[key];
  const facet = CATALOGUE_FACETS[key];
  const filters = getCatalogueFilterState(key);
  const locations = catalogueFilterOptions(items, 'location');
  const facets = catalogueFilterOptions(items, facet.field);
  const amenities = key === 'hotels' ? catalogueFilterOptions(items, 'amenities') : [];
  if (!locations.includes(filters.location)) filters.location = '';
  if (!facets.includes(filters.facet)) filters.facet = '';
  if (!amenities.includes(filters.amenity)) filters.amenity = '';
  const filterBox = document.getElementById('cat-filters');
  if (!filterBox) return;

  const ratingOptions = [
    { value: '4.5', label: '4.5+ stars' },
    { value: '4', label: '4+ stars' },
    { value: '3', label: '3+ stars' },
  ];
  const sortOptions = [
    { value: 'recommended', label: 'Recommended' },
    { value: 'rating', label: 'Highest rated' },
    { value: 'name', label: 'Name A–Z' },
  ];
  if (key === 'hotels' || key === 'culturestay') {
    sortOptions.push(
      { value: 'price-low', label: 'Price: low to high' },
      { value: 'price-high', label: 'Price: high to low' }
    );
  }
  if (key === 'utsav') sortOptions.push({ value: 'date', label: 'Soonest first' });
  const activeCount = [
    filters.location, filters.facet, filters.amenity, filters.minRating,
    filters.maxPrice, filters.ecoOnly, filters.dateFrom, filters.dateTo,
  ].filter(Boolean).length;

  filterBox.innerHTML = `
    <section class="card catalogue-filter-panel" aria-label="Filter ${escapeHtml(cfg.title)}">
      <div class="catalogue-filter-heading">
        <div><p class="eyebrow">MAKE IT YOURS</p><h2>Find your ${key === 'hotels' || key === 'culturestay' ? 'ideal stay' : 'next discovery'}</h2></div>
        <button class="btn-link" type="button" onclick="clearCatalogueFilters('${key}')">Clear filters${activeCount ? ` (${activeCount})` : ''}</button>
      </div>
      <div class="catalogue-filter-grid">
        ${catalogueSelect(key, 'cat-location', 'Location', filters.location, locations, 'All locations', 'location')}
        ${catalogueSelect(key, 'cat-facet', facet.label, filters.facet, facets, `All ${facet.label.toLowerCase()}s`, facet.field)}
        ${catalogueSelect(key, 'cat-min-rating', 'Minimum rating', filters.minRating, ratingOptions, 'Any rating', 'rating')}
        ${catalogueSelect(key, 'cat-sort', 'Sort by', filters.sort || 'recommended', sortOptions, 'Choose order', 'sort')}
        ${(key === 'hotels' || key === 'culturestay') ? `
          <div class="field">
            <label for="cat-budget">Maximum price per night (₹)</label>
            <input id="cat-budget" type="number" min="1" max="10000000" step="500" value="${escapeHtml(filters.maxPrice || '')}" placeholder="Any budget" onchange="updateCatalogueFilters('${key}')" />
          </div>
        ` : ''}
        ${key === 'hotels' ? `
          ${catalogueSelect(key, 'cat-amenity', 'Amenity', filters.amenity, amenities, 'Any amenity', 'amenities')}
          <label class="catalogue-check-field"><input id="cat-eco-only" type="checkbox" ${filters.ecoOnly ? 'checked' : ''} onchange="updateCatalogueFilters('${key}')" /> Show eco-friendly stays only</label>
        ` : ''}
        ${key === 'utsav' ? `
          <div class="field"><label for="cat-date-from">Events on or after</label><input id="cat-date-from" type="date" value="${escapeHtml(filters.dateFrom || '')}" onchange="updateCatalogueFilters('${key}')" /></div>
          <div class="field"><label for="cat-date-to">Events on or before</label><input id="cat-date-to" type="date" value="${escapeHtml(filters.dateTo || '')}" min="${escapeHtml(filters.dateFrom || '')}" onchange="updateCatalogueFilters('${key}')" /></div>
        ` : ''}
      </div>
    </section>
  `;
}

function updateCatalogueFilters(key) {
  const filters = {
    location: document.getElementById('cat-location')?.value || '',
    facet: document.getElementById('cat-facet')?.value || '',
    minRating: document.getElementById('cat-min-rating')?.value || '',
    sort: document.getElementById('cat-sort')?.value || 'recommended',
  };
  if (key === 'hotels' || key === 'culturestay') {
    filters.maxPrice = document.getElementById('cat-budget')?.value || '';
  }
  if (key === 'hotels') {
    filters.amenity = document.getElementById('cat-amenity')?.value || '';
    filters.ecoOnly = !!document.getElementById('cat-eco-only')?.checked;
  }
  if (key === 'utsav') {
    filters.dateFrom = document.getElementById('cat-date-from')?.value || '';
    filters.dateTo = document.getElementById('cat-date-to')?.value || '';
    const dateTo = document.getElementById('cat-date-to');
    if (dateTo && filters.dateFrom) {
      dateTo.min = filters.dateFrom;
      if (filters.dateTo && filters.dateTo < filters.dateFrom) {
        filters.dateTo = '';
        dateTo.value = '';
      }
    }
  }
  State.catalogueFilters[key] = filters;
  const items = State.catalogueItems[key] || [];
  renderCatalogueFilters(key, items);
  renderCatalogueResults(key, items);
}

function clearCatalogueFilters(key) {
  State.catalogueFilters[key] = {};
  const items = State.catalogueItems[key] || [];
  renderCatalogueFilters(key, items);
  renderCatalogueResults(key, items);
}

function catalogueItemMatchesFilters(key, item, filters) {
  if (filters.location) {
    const locations = [item.location, item.state].filter(Boolean).map((value) => String(value).toLocaleLowerCase());
    if (!locations.includes(filters.location.toLocaleLowerCase())) return false;
  }
  if (filters.minRating && Number(item.rating || 0) < Number(filters.minRating)) return false;
  if (filters.maxPrice && Number(item.pricePerNight || 0) > Number(filters.maxPrice)) return false;
  if (filters.facet) {
    const facet = CATALOGUE_FACETS[key];
    const values = facet.field === 'tags'
      ? item.tags || []
      : facet.field === 'type'
        ? [item.type || (item.isEcoFriendly ? 'eco' : 'hotel')]
        : facet.field === 'region'
          ? [item.region || item.state]
        : [item[facet.field]];
    if (!values.map(String).includes(filters.facet)) return false;
  }
  if (filters.amenity && !(item.amenities || []).includes(filters.amenity)) return false;
  if (filters.ecoOnly && !item.isEcoFriendly && item.type !== 'eco') return false;
  const eventStart = item.startDate ? String(item.startDate).slice(0, 10) : '';
  const eventEnd = item.endDate ? String(item.endDate).slice(0, 10) : '';
  if (filters.dateFrom && (!eventEnd || eventEnd < filters.dateFrom)) return false;
  if (filters.dateTo && (!eventStart || eventStart > filters.dateTo)) return false;
  return true;
}

function renderCatalogueResults(key, items) {
  const cfg = CATALOGUES[key];
  const box = document.getElementById('cat-results');
  if (!box) return;
  const filters = getCatalogueFilterState(key);
  const results = items.filter((item) => catalogueItemMatchesFilters(key, item, filters));
  const sort = filters.sort || 'recommended';
  if (sort === 'rating') results.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  if (sort === 'name') results.sort((a, b) => String(a.name).localeCompare(String(b.name)));
  if (sort === 'price-low') results.sort((a, b) => Number(a.pricePerNight || 0) - Number(b.pricePerNight || 0));
  if (sort === 'price-high') results.sort((a, b) => Number(b.pricePerNight || 0) - Number(a.pricePerNight || 0));
  if (sort === 'date') results.sort((a, b) => new Date(a.startDate || 0) - new Date(b.startDate || 0));
  if (!results.length) {
    box.innerHTML = `<p class="catalogue-results-meta">Showing 0 of ${items.length} ${escapeHtml(cfg.title.toLowerCase())}</p><p class="empty-state">No listings match these filters. Try changing your choices or clear the filters.</p>`;
    return;
  }

  const cards = results.map((item) => {
    const price = item.pricePerNight ? `<span class="price">₹${Number(item.pricePerNight).toLocaleString('en-IN')}${cfg.priceLabel || ''}</span>` : '';
    const sub = item.state ? `${item.location || ''} · ${item.state}` : (item.location || '');
    const type = key === 'hotels' ? 'Hotel' : key === 'culturestay' ? 'CultureStay' : key;
    const reviewCount = Math.max(Number(item.reviewCount || 0), Array.isArray(item.reviews) ? item.reviews.length : 0);
    const savedPlace = {
      id: String(item._id),
      type,
      name: item.name,
      location: item.location || '',
      route: `#/${key}`,
    };
    const isSaved = getSavedPlaces().some((place) => `${place.type}:${place.id}` === `${type}:${item._id}`);
    const bookBtn = key === 'hotels' || key === 'culturestay'
      ? `<button class="btn btn-sm btn-primary" onclick="event.stopPropagation();openBookingEncoded('${encodeActionValue(JSON.stringify({ id: item._id, type, name: item.name, location: item.location, price: item.pricePerNight }))}')">Book</button>`
      : '';
    const eventDates = item.startDate
      ? `<p class="card-sub">${new Date(item.startDate).toLocaleDateString()}${item.endDate ? ` – ${new Date(item.endDate).toLocaleDateString()}` : ''}</p>`
      : '';
    const image = item.imageUrl && /^https?:\/\//i.test(item.imageUrl)
      ? `<img class="catalogue-image" src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" />`
      : `<div class="card-img">${cfg.icon}</div>`;
    return `
      <article class="card catalogue-card" role="link" tabindex="0" aria-label="View details for ${escapeHtml(item.name)}" onclick="openListingEncoded('${key}','${encodeActionValue(JSON.stringify(item))}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openListingEncoded('${key}','${encodeActionValue(JSON.stringify(item))}')}">
        ${image}
        <div class="card-title">${escapeHtml(item.name)}</div>
        <p class="card-sub">${escapeHtml(sub)}</p>
        ${eventDates}
        ${item.category ? `<span class="badge">${escapeHtml(item.category)}</span>` : ''}
        ${item.description ? `<p class="card-sub">${escapeHtml(item.description)}</p>` : ''}
        <div class="card-row"><span class="rating">⭐ ${escapeHtml(item.rating || '4.5')}${reviewCount ? ` <small>· ${reviewCount} reviews</small>` : ''}</span>${price}</div>
        ${item.isEcoFriendly ? `<span class="badge badge-green">🌿 Eco-friendly · +${item.ecoPointsPerNight} pts/night</span>` : ''}
        ${(item.tags || item.amenities || []).map((tag) => `<span class="badge">${escapeHtml(tag)}</span>`).join('')}
        <div class="card-actions">
          ${bookBtn}
          <button class="btn btn-sm btn-outline" onclick="event.stopPropagation();toggleSavedPlaceEncoded('${encodeActionValue(JSON.stringify(savedPlace))}')">${isSaved ? '♥ Saved' : '♡ Save'}</button>
          ${item.location ? `<button class="btn btn-sm btn-outline" onclick="event.stopPropagation();openMapEncoded('${encodeActionValue(item.location)}')">Directions</button>` : ''}
        </div>
      </article>
    `;
  }).join('');
  box.innerHTML = `<p class="catalogue-results-meta">Showing ${results.length} of ${items.length} ${escapeHtml(cfg.title.toLowerCase())}</p>${cards}`;
}

async function loadCatalogue(key) {
  const cfg = CATALOGUES[key];
  const searchEl = document.getElementById('cat-search');
  const query = searchEl?.value.trim() || '';
  const q = query ? `?q=${encodeURIComponent(query)}` : '';
  const box = document.getElementById('cat-results');
  if (!box) return;
  const requestId = (State.catalogueRequestIds[key] || 0) + 1;
  State.catalogueRequestIds[key] = requestId;
  try {
    const data = await cfg.fetch(q);
    if (State.catalogueRequestIds[key] !== requestId || !box.isConnected) return;
    if (!Array.isArray(data[cfg.field])) throw new Error('The catalogue returned an invalid response.');
    State.catalogueItems[key] = data[cfg.field];
    renderCatalogueFilters(key, data[cfg.field]);
    renderCatalogueResults(key, data[cfg.field]);
  } catch (err) {
    if (State.catalogueRequestIds[key] === requestId && box.isConnected) {
      const filterBox = document.getElementById('cat-filters');
      if (filterBox) filterBox.innerHTML = '';
      box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
  }
}

function openListingEncoded(key, value) {
  const item = JSON.parse(decodeURIComponent(value));
  State.selectedCatalogueItem = { key, item };
  State.listingDetailError = '';
  location.hash = `#/listing?catalogue=${encodeURIComponent(key)}&id=${encodeURIComponent(item._id)}`;
}

function listingRouteParams() {
  const query = location.hash.split('?')[1] || '';
  return new URLSearchParams(query);
}

function validMediaUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value);
}

function encodeActionValue(value) {
  return encodeURIComponent(String(value)).replace(/'/g, '%27');
}

function listingMediaUrls(item, field) {
  const pluralField = field === 'imageUrl' ? 'imageUrls' : 'videoUrls';
  return [...new Set([item[field], ...(item[pluralField] || [])].filter(validMediaUrl))];
}

function viewListingDetail() {
  const params = listingRouteParams();
  const key = params.get('catalogue');
  const id = params.get('id');
  const selected = State.selectedCatalogueItem;
  const item = selected?.key === key && String(selected.item._id) === id ? selected.item : null;
  if (!item) {
    return `<div id="listing-detail"><p class="${State.listingDetailError ? 'error-text' : 'empty-state'}">${escapeHtml(State.listingDetailError || 'Loading place details…')}</p></div>`;
  }

  const cfg = CATALOGUES[key];
  const images = listingMediaUrls(item, 'imageUrl');
  const videos = listingMediaUrls(item, 'videoUrl');
  const reviews = Array.isArray(item.reviews) ? item.reviews : [];
  const reviewCount = Math.max(Number(item.reviewCount || 0), reviews.length);
  const isStay = key === 'hotels' || key === 'culturestay';
  const listingType = key === 'hotels' ? 'Hotel' : key === 'culturestay' ? 'CultureStay' : key;
  const facts = Object.entries(item)
    .filter(([name, value]) => ![
      '_id', '__v', 'owner', 'createdAt', 'updatedAt', 'name', 'description',
      'imageUrl', 'imageUrls', 'videoUrl', 'videoUrls', 'amenities', 'tags',
      'pricePerNight', 'location', 'state', 'rating', 'reviewCount', 'reviews',
    ].includes(name) && value !== undefined && value !== null && value !== '')
    .map(([name, value]) => {
      const label = name.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase());
      const displayValue = value instanceof Date
        ? value.toLocaleDateString()
        : /Date$/.test(name) && value
          ? new Date(value).toLocaleDateString()
          : typeof value === 'boolean'
            ? (value ? 'Yes' : 'No')
            : String(value);
      return `<div><span>${escapeHtml(label)}</span><b>${escapeHtml(displayValue)}</b></div>`;
    });
  const tags = [...(item.amenities || []), ...(item.tags || [])];
  const reviewCards = reviews.length
    ? reviews.slice(0, 5).map((review) => {
        const reviewDate = review.createdAt ? new Date(review.createdAt) : null;
        const dateLabel = reviewDate && !Number.isNaN(reviewDate.getTime())
          ? reviewDate.toLocaleDateString()
          : '';
        return `
          <article class="listing-review">
            <div class="listing-review-heading">
              <strong>${escapeHtml(review.author || 'Traveler')}</strong>
              <span>⭐ ${escapeHtml(review.rating || '—')}${dateLabel ? ` · ${escapeHtml(dateLabel)}` : ''}</span>
            </div>
            <p>${escapeHtml(review.comment || '')}</p>
          </article>
        `;
      }).join('')
    : '<p class="listing-no-reviews">No written reviews yet.</p>';
  const savedPlace = {
    id: String(item._id),
    type: listingType || key,
    name: item.name,
    location: item.location || '',
    route: `#/${key}`,
  };
  const isSaved = getSavedPlaces().some((place) => `${place.type}:${place.id}` === `${savedPlace.type}:${savedPlace.id}`);

  return `
    <div id="listing-detail" class="listing-detail">
      <div class="listing-detail-heading">
        <p class="eyebrow">${escapeHtml(cfg.title.toUpperCase())} · A PLACE TO REMEMBER</p>
        <h1>${escapeHtml(item.name)}</h1>
        <p class="listing-location">📍 ${escapeHtml([item.location, item.state].filter(Boolean).join(' · '))}</p>
        <div class="listing-rating">⭐ ${escapeHtml(item.rating || '4.5')}${reviewCount ? ` <span>(${escapeHtml(reviewCount)} reviews)</span>` : ''}</div>
      </div>
      ${isStay ? `<div class="listing-booking-bar"><div><span>From</span><strong>₹${Number(item.pricePerNight || 0).toLocaleString('en-IN')} <small>/ night</small></strong></div><button class="btn btn-primary" onclick="openBookingEncoded('${encodeActionValue(JSON.stringify({ id: item._id, type: listingType, name: item.name, location: item.location, price: item.pricePerNight }))}')">Book this stay</button></div>` : ''}
      ${images.length
        ? `<div class="listing-gallery">
            <img class="listing-cover" src="${escapeHtml(images[0])}" alt="${escapeHtml(item.name)}" />
            ${images.length > 1 ? `<div class="listing-thumbnails">${images.slice(1).map((url, index) => `<img src="${escapeHtml(url)}" alt="${escapeHtml(item.name)} photo ${index + 2}" loading="lazy" />`).join('')}</div>` : ''}
          </div>`
        : `<div class="listing-gallery-placeholder">${escapeHtml(cfg.icon)}<span>More of this place, in one lovely view.</span></div>`}
      ${videos.length ? `<section class="listing-section"><h2>Watch the place come alive</h2><div class="listing-video-grid">${videos.map((url, index) => `<video controls playsinline preload="metadata" aria-label="${escapeHtml(item.name)} video ${index + 1}"><source src="${escapeHtml(url)}" /></video>`).join('')}</div></section>` : ''}
      ${item.description ? `<section class="listing-section listing-story"><p class="eyebrow">THE STORY</p><h2>Get to know this place</h2><p>${escapeHtml(item.description)}</p></section>` : ''}
      ${facts.length ? `<section class="listing-section"><h2>Good to know</h2><div class="card place-facts">${facts.join('')}</div></section>` : ''}
      ${tags.length ? `<section class="listing-section"><h2>${key === 'culturestay' ? 'Local experiences' : 'Amenities & highlights'}</h2><div class="listing-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</div></section>` : ''}
      <section class="listing-section listing-reviews"><h2>Traveler reviews</h2><p class="listing-review-summary">${reviewCount ? `⭐ ${escapeHtml(item.rating || '4.5')} · Based on ${escapeHtml(reviewCount)} reviews` : 'No ratings yet'}</p>${reviewCards}</section>
      <div class="listing-actions">
        ${item.location ? `<button class="btn btn-outline" onclick="openMapEncoded('${encodeActionValue(item.location)}')">Get directions</button>` : ''}
        <button class="btn btn-outline" onclick="toggleSavedPlaceEncoded('${encodeActionValue(JSON.stringify(savedPlace))}')">${isSaved ? '♥ Saved' : '♡ Save place'}</button>
        <button class="btn btn-outline" onclick="shareEncoded('${encodeActionValue(JSON.stringify({ title: item.name, text: item.location || item.name, url: location.href }))}')">Share</button>
      </div>
    </div>
  `;
}

async function loadListingDetail() {
  const params = listingRouteParams();
  const key = params.get('catalogue');
  const id = params.get('id');
  const cfg = CATALOGUES[key];
  if (!cfg || !id) {
    State.listingDetailError = 'This listing link is incomplete.';
    const box = document.getElementById('listing-detail');
    if (box) box.innerHTML = `<p class="error-text">${escapeHtml(State.listingDetailError)}</p>`;
    return;
  }
  if (State.selectedCatalogueItem?.key === key && String(State.selectedCatalogueItem.item._id) === id) return;
  try {
    const fetchById = {
      hotels: Api.getHotel,
      culturestay: Api.getCultureStay,
      utsav: Api.getUtsavItem,
      crafts: Api.getCraft,
      'hidden-india': Api.getHiddenIndiaItem,
    }[key];
    const { item } = await fetchById(id);
    State.selectedCatalogueItem = { key, item };
    State.listingDetailError = '';
    render();
  } catch (err) {
    State.listingDetailError = `Could not load this listing: ${err.message}`;
    const box = document.getElementById('listing-detail');
    if (box) box.innerHTML = `<p class="error-text">${escapeHtml(State.listingDetailError)}</p>`;
  }
}

function openBookingEncoded(value) {
  openBooking(JSON.parse(decodeURIComponent(value)));
}

function openCatalogueSearchEncoded(key, query) {
  State.pendingCatalogueSearch = { key, query: decodeURIComponent(query) };
  location.hash = `#/${key}`;
}

function openBooking(listing) {
  if (!isLoggedIn()) return (location.hash = '#/login');
  State.selectedListing = listing;
  location.hash = '#/booking';
}

function viewBooking() {
  const listing = State.selectedListing;
  if (!listing) {
    return '<p class="empty-state">Select a hotel or culture stay to start a booking.</p><a class="btn btn-primary" href="#/search">Explore stays</a>';
  }
  const today = new Date().toISOString().slice(0, 10);
  return `
    <h1 style="font-size:19px;">Review your stay</h1>
    <p class="subtitle">Enter the required details to request your reservation</p>
    <div class="booking-layout">
      <form id="booking-form" class="card booking-form" onsubmit="submitBooking(event)">
        <h2 class="section-title" style="margin-top:0;">Stay details</h2>
        <div class="form-grid">
          <div class="field"><label for="booking-checkin">Check-in <span class="required-mark">*</span></label><input id="booking-checkin" type="date" min="${today}" required onchange="setBookingCheckoutMinimum(); updateBookingEstimate()" /></div>
          <div class="field"><label for="booking-checkout">Check-out <span class="required-mark">*</span></label><input id="booking-checkout" type="date" min="${today}" required onchange="updateBookingEstimate()" /></div>
        </div>
        <div class="form-grid">
          <div class="field"><label for="booking-guests">Guests <span class="required-mark">*</span></label><input id="booking-guests" type="number" min="1" max="20" value="2" required /></div>
          <div class="field"><label for="booking-rooms">Rooms <span class="required-mark">*</span></label><input id="booking-rooms" type="number" min="1" max="10" value="1" required onchange="updateBookingEstimate()" /></div>
        </div>
        <h2 class="section-title">Lead guest</h2>
        <div class="field"><label for="booking-contact-name">Full name <span class="required-mark">*</span></label><input id="booking-contact-name" autocomplete="name" minlength="2" maxlength="100" value="${escapeHtml(State.user.fullName || '')}" required /></div>
        <div class="field"><label for="booking-contact-email">Email <span class="required-mark">*</span></label><input id="booking-contact-email" type="email" autocomplete="email" maxlength="254" value="${escapeHtml(State.user.email || '')}" required /></div>
        <div class="field"><label for="booking-contact-phone">Mobile number <span class="required-mark">*</span></label><input id="booking-contact-phone" type="tel" autocomplete="tel" inputmode="tel" pattern="[+]?[0-9 ()().-]{7,20}" title="Enter a valid phone number" value="${escapeHtml(State.user.phone || '')}" required /></div>
        <div class="field"><label for="booking-requests">Special requests <span class="form-note">(optional)</span></label><textarea id="booking-requests" rows="3" maxlength="500" placeholder="Accessibility or arrival notes"></textarea></div>
        <label class="terms-check"><input id="booking-terms" type="checkbox" required /> I confirm these details are correct and agree to the booking terms. <span class="required-mark">*</span></label>
        <p class="form-note">This demo confirms a reservation in the app. It does not process a payment or contact the property.</p>
        <div id="booking-error"></div>
        <button id="booking-submit" class="btn btn-primary" type="submit">Book this stay</button>
      </form>
      <aside class="card booking-summary">
        <p class="eyebrow">YOUR STAY</p>
        <div class="card-title">${escapeHtml(listing.name)}</div>
        <p class="card-sub">${escapeHtml(listing.location || '')}</p>
        <div class="summary-row"><span>Price per night</span><b>₹${Number(listing.price).toLocaleString('en-IN')}</b></div>
        <div class="summary-row"><span>Stay</span><b id="booking-night-count">Select dates</b></div>
        <div class="summary-row"><span>Rooms</span><b id="booking-room-count">1</b></div>
        <div class="summary-total"><span>Estimated total</span><b id="booking-total">₹0</b></div>
        <p class="form-note">Final amount is calculated by nights × room price. Payment is not collected in this prototype.</p>
      </aside>
    </div>
  `;
}

function setBookingCheckoutMinimum() {
  const checkIn = document.getElementById('booking-checkin')?.value;
  const checkOut = document.getElementById('booking-checkout');
  if (checkIn && checkOut) {
    checkOut.min = new Date(new Date(`${checkIn}T00:00:00`).getTime() + 86400000).toISOString().slice(0, 10);
  }
}

function updateBookingEstimate() {
  const listing = State.selectedListing;
  const checkIn = document.getElementById('booking-checkin')?.value;
  const checkOut = document.getElementById('booking-checkout')?.value;
  const rooms = Number(document.getElementById('booking-rooms')?.value || 1);
  const nightsEl = document.getElementById('booking-night-count');
  const roomsEl = document.getElementById('booking-room-count');
  const totalEl = document.getElementById('booking-total');
  if (!listing || !nightsEl || !roomsEl || !totalEl) return;
  roomsEl.textContent = String(rooms);
  const nights = checkIn && checkOut
    ? Math.round((new Date(`${checkOut}T00:00:00`) - new Date(`${checkIn}T00:00:00`)) / 86400000)
    : 0;
  nightsEl.textContent = nights > 0 ? `${nights} night${nights === 1 ? '' : 's'}` : 'Select dates';
  totalEl.textContent = `₹${(nights > 0 ? nights * Number(listing.price) * rooms : 0).toLocaleString('en-IN')}`;
}

async function submitBooking(event) {
  event.preventDefault();
  const errorBox = document.getElementById('booking-error');
  const checkIn = document.getElementById('booking-checkin').value;
  const checkOut = document.getElementById('booking-checkout').value;
  if (new Date(checkOut) <= new Date(checkIn)) {
    errorBox.innerHTML = '<p class="error-text">Check-out must be after check-in.</p>';
    return;
  }
  const submitButton = document.getElementById('booking-submit');
  const payload = {
    listingType: State.selectedListing.type,
    listingId: State.selectedListing.id,
    checkIn,
    checkOut,
    guests: Number(document.getElementById('booking-guests').value),
    rooms: Number(document.getElementById('booking-rooms').value),
    contactName: document.getElementById('booking-contact-name').value.trim(),
    contactEmail: document.getElementById('booking-contact-email').value.trim(),
    contactPhone: document.getElementById('booking-contact-phone').value.trim(),
    specialRequests: document.getElementById('booking-requests').value.trim(),
    termsAccepted: document.getElementById('booking-terms').checked,
  };
  errorBox.innerHTML = '';
  submitButton.disabled = true;
  submitButton.textContent = 'Confirming…';
  try {
    await Api.createBooking(payload);
    State.selectedListing = null;
    toast('Booking confirmed');
    location.hash = '#/bookings';
  } catch (err) {
    errorBox.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  } finally {
    if (submitButton.isConnected) {
      submitButton.disabled = false;
      submitButton.textContent = 'Confirm reservation';
    }
  }
}

// ---------------------------------------------------------------------
// 14. Bookings
// ---------------------------------------------------------------------
function viewBookings() {
  return `
    <h1 style="font-size:19px;">My Bookings</h1>
    <p class="subtitle">Manage Your Travel</p>
    <div id="bookings-list"><p class="empty-state">Loading...</p></div>
  `;
}
async function loadBookings() {
  const box = document.getElementById('bookings-list');
  if (!box) return;
  if (!isLoggedIn()) {
    box.innerHTML = `<p class="empty-state">Please <a href="#/login">log in</a> to see your bookings.</p>`;
    return;
  }
  try {
    const { bookings } = await Api.myBookings();
    if (!bookings.length) {
      box.innerHTML = `<p class="empty-state">No bookings yet. Explore <a href="#/hotels">Hotels</a> or <a href="#/culturestay">Culture Stay</a> to book one.</p>`;
      return;
    }
    box.innerHTML = bookings
      .map(
        (b) => `
      <div class="card">
        <div class="card-title">${escapeHtml(b.listingName)}</div>
        <p class="card-sub">${escapeHtml(b.location)}</p>
        <p class="card-sub">${new Date(b.checkIn).toLocaleDateString()} - ${new Date(b.checkOut).toLocaleDateString()} · ${b.rooms} Room(s) · ${b.guests} Guests</p>
        <span class="badge ${b.status === 'confirmed' ? 'badge-green' : ''}">${escapeHtml(b.status)}</span>
        <div class="card-row" style="margin-top:10px;">
          <span class="price">₹${b.totalPrice}</span>
          ${
            b.status === 'confirmed'
              ? `<button class="btn btn-sm btn-outline" onclick="cancelBooking('${b._id}')">Cancel</button>`
              : ''
          }
        </div>
      </div>`
      )
      .join('');
  } catch (err) {
    box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}
async function cancelBooking(id) {
  try {
    await Api.cancelBooking(id);
    toast('Booking cancelled');
    loadBookings();
  } catch (err) {
    toast(err.message);
  }
}

// ---------------------------------------------------------------------
// 12. Green Points
// ---------------------------------------------------------------------
function viewGreenPoints() {
  return `
    <h1 style="font-size:19px;">🌿 Green Points</h1>
    <p class="subtitle">Eco-Friendly Stays for a Greener India</p>
    <div id="gp-summary"><p class="empty-state">Loading...</p></div>
  `;
}
async function loadGreenPoints() {
  const box = document.getElementById('gp-summary');
  if (!box) return;
  if (!isLoggedIn()) {
    box.innerHTML = `<p class="empty-state">Please <a href="#/login">log in</a> to see your Green Points.</p>`;
    return;
  }
  try {
    const { total, history } = await Api.myGreenPoints();
    box.innerHTML = `
      <div class="hero" style="background:linear-gradient(135deg,#BFE8CE,#6FBF8E);color:#0F3B21;">
        <p style="font-weight:700;">Your Balance</p>
        <h2>${total} Points</h2>
        <p>Earn points by staying at eco-friendly hotels and homestays.</p>
      </div>
      <p class="section-title">How it works</p>
      <div class="tile-grid">
        <button class="tile" onclick="location.hash='#/hotels'"><span class="icon">🏨</span><span class="label">Stay at Eco-friendly Hotels</span></button>
        <button class="tile" onclick="document.getElementById('green-points-history').scrollIntoView({ behavior: 'smooth' })"><span class="icon">⭐</span><span class="label">View points history</span></button>
        <button class="tile" onclick="document.getElementById('redeem-points').focus()"><span class="icon">🎁</span><span class="label">Redeem Rewards</span></button>
      </div>
      <div class="card">
        <h2 class="section-title" style="margin-top:0;">Redeem points</h2>
        <div class="field"><label for="redeem-points">Points to redeem</label><input id="redeem-points" type="number" min="1" step="1" max="${total}" /></div>
        <div class="field"><label for="redeem-reason">Reward or reason</label><input id="redeem-reason" maxlength="100" placeholder="e.g. Community reward" /></div>
        <button class="btn btn-outline" onclick="redeemGreenPoints()">Redeem</button>
      </div>
      <p class="section-title" id="green-points-history">History</p>
      ${
        history.length
          ? history
              .map(
                (h) => `
          <div class="list-row">
            <div class="left"><span>${h.points > 0 ? '➕' : '➖'}</span><div>${escapeHtml(h.reason)}<div class="card-sub">${new Date(h.createdAt).toLocaleDateString()}</div></div></div>
            <b style="color:${h.points > 0 ? 'var(--green)' : '#C0392B'}">${h.points > 0 ? '+' : ''}${h.points}</b>
          </div>`
              )
              .join('')
          : `<p class="empty-state">No activity yet — book an eco-friendly hotel to start earning.</p>`
      }
    `;
  } catch (err) {
    box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}

async function redeemGreenPoints() {
  const points = Number(document.getElementById('redeem-points').value);
  const reason = document.getElementById('redeem-reason').value.trim();
  try {
    const { total } = await Api.redeemGreenPoints({ points, reason });
    State.user.greenPoints = total;
    setUser(State.user);
    toast('Points redeemed');
    await loadGreenPoints();
    if (location.hash === '#/profile') loadProfileDashboard();
  } catch (err) {
    toast(err.message);
  }
}

// ---------------------------------------------------------------------
// 13. Kawach (Safety)
// ---------------------------------------------------------------------
function viewKawach() {
  return `
    <h1 style="font-size:19px;">🛡️ Kawach</h1>
    <p class="subtitle">Your Safety, Our Priority</p>
    <p class="safety-notice">This demo can save an SOS record but cannot contact emergency services. For immediate help, call a number below.</p>
    <button class="sos-btn" onclick="raiseSos()">Record SOS Alert <span>Demo only</span> 🆘</button>
    <div id="kawach-contacts" class="tile-grid"><p class="empty-state">Loading contacts...</p></div>
    <p class="section-title">Safety Tips</p>
    <div class="card"><b>📖 Travel guidelines</b><p class="card-sub">Keep your phone charged, share your itinerary with someone you trust, and use official transport and accommodation.</p></div>
    <div class="card"><b>📕 Emergency handbook</b><p class="card-sub">Tap a number above to call. If you are in immediate danger, contact local emergency services directly.</p></div>
  `;
}
async function loadKawach() {
  const box = document.getElementById('kawach-contacts');
  if (!box) return;
  try {
    const { contacts } = await Api.getEmergencyContacts();
    const iconFor = { Police: '👮', Ambulance: '🚑', 'Women Helpline': '💜', 'Tourist Helpline': '📞' };
    box.innerHTML = contacts
      .map(
        (c) => `
      <a class="tile emergency-tile" href="tel:${encodeURIComponent(c.number)}">
        <div class="icon">${iconFor[c.label] || '📞'}</div>
        <div class="label">${c.number}</div>
        <div class="sub">${escapeHtml(c.label)}</div>
      </a>`
      )
      .join('');
  } catch (err) {
    box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}
function raiseSos() {
  if (!isLoggedIn()) return (location.hash = '#/login');
  if (!window.confirm('This demo only records an SOS in the app; it does not contact emergency services. Call the emergency numbers on this screen for immediate help. Record a demo alert?')) return;
  if (!navigator.geolocation) return sendSos(null, null);
  navigator.geolocation.getCurrentPosition(
    (pos) => sendSos(pos.coords.latitude, pos.coords.longitude),
    () => sendSos(null, null)
  );
}
async function sendSos(lat, lng) {
  try {
    const { message } = await Api.raiseSos({ lat, lng, label: 'SOS from app' });
    toast(message);
  } catch (err) {
    toast(err.message);
  }
}

// ---------------------------------------------------------------------
// 15. Profile & Help
// ---------------------------------------------------------------------
function viewProfile() {
  if (!isLoggedIn()) {
    return `<div class="empty-state" style="margin-top:60px;">Please <a href="#/login">log in</a> to view your profile.</div>`;
  }
  const u = State.user;
  const avatar = u.avatarUrl && /^https?:\/\//i.test(u.avatarUrl)
    ? `<img class="profile-avatar" src="${escapeHtml(u.avatarUrl)}" alt="Profile photo" />`
    : `<div class="avatar profile-avatar">${initials(u.fullName)}</div>`;
  const isTourist = u.role === 'tourist';
  const roleLabels = { tourist: 'Tourist / User', hotel_owner: 'Hotel owner', homestay_owner: 'Local homestay owner' };
  return `
    <div class="profile-heading">
      ${avatar}
      <h1 style="font-size:18px;margin:0;">${escapeHtml(u.fullName)}</h1>
      <p class="card-sub">${escapeHtml(u.email)}</p>
      <span class="badge">${escapeHtml(roleLabels[u.role] || u.role)}</span>
      <button class="btn-link" onclick="location.hash='#/profile/edit'">Edit profile</button>
    </div>
    <div class="card role-switch-card">
      <h2 class="card-title">Choose your experience</h2>
      <p class="card-sub">Switch roles using the same account. Owner accounts are a demo experience and are not identity-verified.</p>
      <div class="field">
        <label for="active-role">Active role</label>
        <select id="active-role">
          ${Object.entries(roleLabels).map(([role, label]) => `<option value="${role}" ${u.role === role ? 'selected' : ''}>${label}</option>`).join('')}
        </select>
      </div>
      <button class="btn btn-outline" onclick="switchActiveRole()">Switch experience</button>
    </div>
    ${
      isTourist
        ? `<div class="profile-stats" id="profile-stats"><div class="stat-card">Bookings <b>…</b></div><div class="stat-card">Green Points <b>${Number(u.greenPoints || 0)}</b></div><div class="stat-card">Saved <b>${getSavedPlaces().length}</b></div></div>
          <div class="list-row" onclick="location.hash='#/bookings'"><div class="left">🧳 My Bookings</div><span class="arrow">›</span></div>
          <div class="list-row" onclick="location.hash='#/green-points'"><div class="left">🌿 Green Points</div><span class="arrow">›</span></div>
          <div class="list-row" onclick="location.hash='#/profile/saved'"><div class="left">❤️ Saved Places</div><span class="arrow">›</span></div>
          <div class="list-row" onclick="location.hash='#/profile/history'"><div class="left">🕘 Travel History</div><span class="arrow">›</span></div>`
        : `<div class="card"><h2 class="card-title">${u.role === 'hotel_owner' ? 'Your hotel workspace' : 'Your local hosting space'}</h2><p class="card-sub">${u.role === 'hotel_owner' ? 'Manage hotel listings, guest reservations, and sustainable stays.' : 'Welcome travellers, share local experiences, and keep in touch with your guests.'}</p><button class="btn btn-outline" onclick="location.hash='#/home'">${u.role === 'hotel_owner' ? 'Open hotel dashboard' : 'Open host dashboard'}</button></div>`
    }
    <div class="list-row" onclick="location.hash='#/profile/settings'"><div class="left">⚙️ Preferences & Settings</div><span class="arrow">›</span></div>
    ${isTourist ? '<div class="list-row" onclick="location.hash=\'#/help\'"><div class="left">❓ Help & Support</div><span class="arrow">›</span></div>' : ''}
    <div class="list-row" onclick="location.hash='#/about'"><div class="left">ℹ️ About Sanskriti-Setu</div><span class="arrow">›</span></div>
    <button class="btn btn-danger" style="margin-top:20px;" onclick="logout()">Logout</button>
  `;
}

async function loadProfileDashboard() {
  const box = document.getElementById('profile-stats');
  if (!box || !isLoggedIn()) return;
  try {
    if (State.user.role === 'tourist') {
      const [bookingData, pointData] = await Promise.all([Api.myBookings(), Api.myGreenPoints()]);
      box.innerHTML = `
        <div class="stat-card">Bookings <b>${bookingData.count}</b></div>
        <div class="stat-card">Green Points <b>${pointData.total}</b></div>
        <div class="stat-card">Saved <b>${getSavedPlaces().length}</b></div>
      `;
    } else {
      const { summary } = await Api.ownerDashboard();
      box.innerHTML = `
        <div class="stat-card">Listings <b>${summary.listingCount}</b></div>
        <div class="stat-card">Reservations <b>${summary.reservationCount}</b></div>
        <div class="stat-card">Host rewards <b>${summary.rewardPoints}</b></div>
      `;
    }
  } catch (err) {
    box.innerHTML = `<p class="error-text">Could not load profile totals: ${escapeHtml(err.message)}</p>`;
  }
}

async function switchActiveRole() {
  const role = document.getElementById('active-role')?.value;
  if (!['tourist', 'hotel_owner', 'homestay_owner'].includes(role) || role === State.user.role) {
    toast('Choose a different role to switch');
    return;
  }
  try {
    const { token, user } = await Api.switchRole(role);
    Api.setToken(token);
    setUser(user);
    State.routeHistory = [];
    toast(`Switched to ${role === 'tourist' ? 'tourist' : role === 'hotel_owner' ? 'hotel owner' : 'homestay owner'} experience`);
    location.hash = '#/home';
  } catch (err) {
    toast(`Could not switch role: ${err.message}`);
  }
}

function viewEditProfile() {
  const u = State.user;
  return `
    <h1 style="font-size:19px;">Edit profile</h1>
    <p class="subtitle">Keep your contact details up to date</p>
    <form class="card" onsubmit="saveProfile(event)">
      <div class="field"><label for="profile-name">Full name</label><input id="profile-name" required maxlength="100" value="${escapeHtml(u.fullName)}" /></div>
      <div class="field"><label for="profile-phone">Phone</label><input id="profile-phone" type="tel" maxlength="30" value="${escapeHtml(u.phone || '')}" /></div>
      <div class="field"><label for="profile-avatar">Avatar image URL (optional)</label><input id="profile-avatar" type="url" value="${escapeHtml(u.avatarUrl || '')}" /></div>
      <div id="profile-error"></div>
      <button class="btn btn-primary" type="submit">Save changes</button>
    </form>
  `;
}

async function saveProfile(event) {
  event.preventDefault();
  const errorBox = document.getElementById('profile-error');
  try {
    const { user } = await Api.updateProfile({
      fullName: document.getElementById('profile-name').value.trim(),
      phone: document.getElementById('profile-phone').value.trim(),
      avatarUrl: document.getElementById('profile-avatar').value.trim(),
    });
    setUser(user);
    toast('Profile updated');
    location.hash = '#/profile';
  } catch (err) {
    errorBox.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}

function viewSavedPlaces() {
  const places = getSavedPlaces();
  return `
    <h1 style="font-size:19px;">Saved places</h1>
    <p class="subtitle">Your personal travel shortlist, saved on this device</p>
    ${
      places.length
        ? places.map((place) => `
          <div class="card">
            <div class="card-title">${escapeHtml(place.name)}</div>
            <p class="card-sub">${escapeHtml(place.location)}</p>
            <div class="card-actions">
              <button class="btn btn-sm btn-outline" onclick="openMapEncoded('${encodeURIComponent(place.location)}')">Directions</button>
              <button class="btn btn-sm btn-outline" onclick="toggleSavedPlaceEncoded('${encodeURIComponent(JSON.stringify(place))}')">Remove</button>
              ${place.route ? `<a class="btn btn-sm btn-primary" href="${escapeHtml(place.route)}">Browse</a>` : ''}
            </div>
          </div>
        `).join('')
        : '<p class="empty-state">No saved places yet. Use the Save button on a listing or heritage site.</p>'
    }
  `;
}

function viewTravelHistory() {
  return `<h1 style="font-size:19px;">Travel history</h1><p class="subtitle">Your bookings and trip stays</p><div id="travel-history"><p class="empty-state">Loading your trips...</p></div>`;
}

async function loadTravelHistory() {
  const box = document.getElementById('travel-history');
  if (!box) return;
  try {
    const { bookings } = await Api.myBookings();
    if (!bookings.length) {
      box.innerHTML = '<p class="empty-state">Your completed and upcoming trips will appear here.</p>';
      return;
    }
    box.innerHTML = bookings.map((booking) => `
      <div class="card">
        <div class="card-title">${escapeHtml(booking.listingName)}</div>
        <p class="card-sub">${escapeHtml(booking.location)}</p>
        <p class="card-sub">${new Date(booking.checkIn).toLocaleDateString()} – ${new Date(booking.checkOut).toLocaleDateString()}</p>
        <span class="badge ${booking.status === 'confirmed' ? 'badge-green' : ''}">${escapeHtml(booking.status)}</span>
      </div>
    `).join('');
  } catch (err) {
    box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
  }
}

function viewProfileSettings() {
  return `
    <h1 style="font-size:19px;">Preferences</h1>
    <div class="card">
      <div class="card-title">Appearance</div>
      <p class="card-sub">Choose a theme for this browser.</p>
      <button class="btn btn-outline theme-setting-button" onclick="toggleTheme()">${State.theme === 'dark' ? '☀️ Switch to light theme' : '🌙 Switch to dark theme'}</button>
    </div>
    <p class="subtitle">Choose the language shown in your profile</p>
    <div class="field"><label for="preferred-language">Preferred language</label>
      <select id="preferred-language" class="form-select">
        ${['English', 'हिन्दी', 'ಕನ್ನಡ', 'தமிழ்', 'తెలుగు', 'বাংলা'].map((language) => `<option ${State.user.preferredLanguage === language ? 'selected' : ''}>${language}</option>`).join('')}
      </select>
    </div>
    <button class="btn btn-primary" onclick="savePreferences()">Save preferences</button>
    <p class="form-note">The current MVP stores your preference; translations are not yet available for every screen.</p>
  `;
}

async function savePreferences() {
  try {
    const { user } = await Api.updateProfile({ preferredLanguage: document.getElementById('preferred-language').value });
    setUser(user);
    toast('Preferences saved');
    render();
  } catch (err) {
    toast(err.message);
  }
}

function viewAbout() {
  return `
    <h1 style="font-size:19px;">About Sanskriti-Setu</h1>
    <p class="subtitle">Explore culture · Empower communities</p>
    <div class="card"><b>Discover</b><p class="card-sub">Explore heritage sites, local stays, festivals, crafts, museums, and lesser-known destinations.</p></div>
    <div class="card"><b>Plan and book</b><p class="card-sub">Use Atithi’s offline destination guide for trip ideas and book hotels or culture stays.</p></div>
    <div class="card"><b>Travel responsibly</b><p class="card-sub">Earn Green Points for eligible eco-friendly hotel bookings.</p></div>
    <div class="card"><b>Prototype limitations</b><p class="card-sub">Atithi uses a built-in offline guide, not a generative AI model, so suggestions are limited to curated destinations. Heritage Lens does not perform image recognition. SOS alerts are recorded in the app and do not notify emergency services.</p></div>
  `;
}

function viewHelp() {
  return `
    <h1 style="font-size:19px;">Help & Support</h1>
    <p class="subtitle">We're here for a safe, smooth journey</p>
    <div class="card"><b>📞 Tourist Helpline:</b> <a href="tel:1363">Call 1363</a></div>
    <div class="card"><b>🛡️ Safety:</b> Use Kawach for SOS alerts and local emergency numbers.</div>
    <div class="card"><b>🧭 Atithi Travel Buddy:</b> Chat or ask for an offline trip plan from the Home screen.</div>
    <div class="card"><b>📧 Contact us:</b> <a href="mailto:support@sanskriti-setu.app">support@sanskriti-setu.app</a></div>
  `;
}

function viewSearch() {
  const items = Object.entries(CATALOGUES);
  return `
    <h1 style="font-size:19px;">Explore</h1>
    <p class="subtitle">Search destinations and listings or browse a category</p>
    <form class="world-search-form" onsubmit="submitGlobalSearch(event)">
      <label for="global-search">Search destinations worldwide</label>
      <div class="search-bar">🔍 <input id="global-search" value="${escapeHtml(State.globalSearchQuery)}" minlength="2" maxlength="120" placeholder="City, landmark, region..." oninput="searchAllCatalogues()" required /><button class="btn btn-primary btn-sm" type="submit">Search</button></div>
    </form>
    <div id="global-search-results"><p class="form-note">${State.globalSearchQuery.length >= 2 ? 'Searching local listings…' : 'Enter at least 2 characters to search local listings.'}</p></div>
    <div id="world-place-results"><p class="form-note">Press Search to find matching destinations worldwide.</p></div>
    <p class="attribution">World place search uses OpenStreetMap Nominatim. Search is sent only when you press Search; results are cached on the server. © OpenStreetMap contributors.</p>
    <p class="section-title">Browse categories</p>
    ${items
      .map(
        ([key, cfg]) => `
      <div class="list-row" onclick="location.hash='#/${key}'">
        <div class="left">${cfg.icon} ${cfg.title}</div>
        <span class="arrow">›</span>
      </div>`
      )
      .join('')}
  `;
}

async function submitGlobalSearch(event) {
  event.preventDefault();
  await Promise.all([searchAllCatalogues(true), searchWorldPlaces()]);
}

function searchAllCatalogues(immediate = false) {
  const query = document.getElementById('global-search')?.value.trim() || '';
  const box = document.getElementById('global-search-results');
  if (!box) return Promise.resolve();
  State.globalSearchQuery = query;
  const requestId = ++State.searchRequestId;
  if (State.searchTimer) clearTimeout(State.searchTimer);
  State.searchTimer = null;
  State.searchPlaceRequestId++;
  if (query !== State.globalWorldSearchQuery) State.globalWorldSearchQuery = '';
  const worldBox = document.getElementById('world-place-results');
  if (worldBox) {
    worldBox.innerHTML = query.length >= 2
      ? '<p class="form-note">Press Search to find matching destinations worldwide.</p>'
      : '';
  }
  if (query.length < 2) {
    box.innerHTML = '<p class="form-note">Enter at least 2 characters to search.</p>';
    return Promise.resolve();
  }

  box.innerHTML = '<p class="empty-state">Searching listings...</p>';
  if (immediate) return performCatalogueSearch(query, requestId, box);
  State.searchTimer = setTimeout(() => {
    State.searchTimer = null;
    performCatalogueSearch(query, requestId, box);
  }, 250);
  return Promise.resolve();
}

async function performCatalogueSearch(query, requestId, box) {
  if (!box.isConnected) return;
  try {
    const encoded = `?q=${encodeURIComponent(query)}`;
    const settled = await Promise.allSettled(Object.entries(CATALOGUES).map(async ([key, cfg]) => {
      try {
        const data = await cfg.fetch(encoded);
        if (!Array.isArray(data[cfg.field])) {
          throw new Error('Search returned an invalid response.');
        }
        return { key, cfg, items: data[cfg.field] };
      } catch (err) {
        throw new Error(`${cfg.title}: ${err.message}`);
      }
    }));
    if (requestId !== State.searchRequestId || !box.isConnected) return;
    const matches = [];
    const errors = [];
    settled.forEach((result) => {
      if (result.status === 'fulfilled') {
        const { key, cfg, items: found } = result.value;
        found.forEach((item) => matches.push({ key, cfg, item }));
      } else {
        errors.push(String(result.reason?.message || result.reason));
      }
    });

    const matchMarkup = matches.length
      ? `<p class="section-title">Local listings (${matches.length})</p>${matches.map(({ key, cfg, item }) => `
          <button class="global-search-result" type="button" onclick="openListingEncoded('${key}','${encodeActionValue(JSON.stringify(item))}')">
            <span class="global-search-icon">${cfg.icon}</span>
            <span class="global-search-copy"><b>${escapeHtml(item.name)}</b><small>${escapeHtml([item.location, item.state].filter(Boolean).join(' · ') || cfg.title)}</small><span class="badge">${escapeHtml(cfg.title)}</span></span>
            <span class="arrow">›</span>
          </button>
        `).join('')}`
      : '';
    const noMatchesMarkup = !matches.length && !errors.length
      ? '<p class="empty-state">No local listings match this search. Try another name, city, or spelling.</p>'
      : '';
    const errorMarkup = errors.length
      ? `<p class="error-text">Some listing categories could not be searched: ${escapeHtml(errors.join(' · '))}</p>`
      : '';
    box.innerHTML = `${matchMarkup}${noMatchesMarkup}${errorMarkup}`;
  } catch (err) {
    if (requestId === State.searchRequestId && box.isConnected) {
      box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
  }
}

async function searchWorldPlaces() {
  const query = document.getElementById('global-search')?.value.trim() || '';
  const box = document.getElementById('world-place-results');
  if (!box) return;
  if (query.length < 2) {
    box.innerHTML = '<p class="form-note">Enter at least 2 characters to search worldwide places.</p>';
    return;
  }
  const requestId = ++State.searchPlaceRequestId;
  box.innerHTML = '<p class="empty-state">Searching destinations worldwide…</p>';
  try {
    const data = await Api.searchPlaces(query);
    if (requestId !== State.searchPlaceRequestId || !box.isConnected) return;
    if (!Array.isArray(data.places)) throw new Error('The place search returned an invalid response.');
    State.globalWorldSearchQuery = query;
    box.innerHTML = data.places.length
      ? `<p class="section-title">World destinations (${data.count ?? data.places.length})</p>${renderPlaceCards(data.places)}`
      : '<p class="empty-state">No matching places found. Try a more specific name.</p>';
  } catch (err) {
    if (requestId === State.searchPlaceRequestId && box.isConnected) {
      box.innerHTML = `<p class="error-text">${escapeHtml(err.message)}</p>`;
    }
  }
}

// ---------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------
const ROUTES = {
  '#/role': () => viewRole(),
  '#/login': () => shell(viewLogin(), { showNav: false }),
  '#/signup': () => shell(viewSignup(), { showNav: false }),
  '#/home': () => shell(viewHome(), { active: '#/home' }),
  '#/atithi': () => shell(viewAtithi(), { active: '#/home' }),
  '#/heritage': () => shell(viewHeritage(), { active: '#/home' }),
  '#/place': () => shell(viewPlace(), { active: '#/search' }),
  '#/listing': () => shell(viewListingDetail(), { active: '#/search' }),
  '#/hotels': () => shell(catalogueView({ ...CATALOGUES.hotels, key: 'hotels' }), { active: '#/search' }),
  '#/culturestay': () => shell(catalogueView({ ...CATALOGUES.culturestay, key: 'culturestay' }), { active: '#/search' }),
  '#/utsav': () => shell(catalogueView({ ...CATALOGUES.utsav, key: 'utsav' }), { active: '#/search' }),
  '#/crafts': () => shell(catalogueView({ ...CATALOGUES.crafts, key: 'crafts' }), { active: '#/search' }),
  '#/hidden-india': () => shell(catalogueView({ ...CATALOGUES['hidden-india'], key: 'hidden-india' }), { active: '#/search' }),
  '#/green-points': () => shell(viewGreenPoints(), { active: '#/profile' }),
  '#/kawach': () => shell(viewKawach(), { active: '#/home' }),
  '#/bookings': () => shell(viewBookings(), { active: '#/bookings' }),
  '#/profile': () => shell(viewProfile(), { active: '#/profile' }),
  '#/profile/edit': () => shell(viewEditProfile(), { active: '#/profile' }),
  '#/profile/saved': () => shell(viewSavedPlaces(), { active: '#/profile' }),
  '#/profile/history': () => shell(viewTravelHistory(), { active: '#/profile' }),
  '#/profile/settings': () => shell(viewProfileSettings(), { active: '#/profile' }),
  '#/owner/reservations': () => shell(viewOwnerReservations(), { active: '#/owner/reservations' }),
  '#/owner/rewards': () => shell(viewOwnerRewards(), { active: '#/owner/rewards' }),
  '#/booking': () => shell(viewBooking(), { active: '#/bookings' }),
  '#/help': () => shell(viewHelp(), { active: '#/help' }),
  '#/search': () => shell(viewSearch(), { active: '#/search' }),
  '#/about': () => shell(viewAbout(), { active: '#/profile' }),
};

// Runs once per route, after the HTML is in the DOM, to fetch data.
const AFTER_RENDER = {
  '#/search': () => {
    const query = State.globalSearchQuery.trim();
    if (query.length >= 2) {
      searchAllCatalogues(true);
      if (State.globalWorldSearchQuery === query) searchWorldPlaces();
    }
  },
  '#/home': () => {
    if (State.user?.role === 'hotel_owner' || State.user?.role === 'homestay_owner') {
      loadOwnerDashboard();
      loadOwnerListings();
    }
  },
  '#/atithi': () => loadAtithiHistory(),
  '#/hotels': () => loadCatalogue('hotels'),
  '#/culturestay': () => loadCatalogue('culturestay'),
  '#/utsav': () => loadCatalogue('utsav'),
  '#/crafts': () => loadCatalogue('crafts'),
  '#/hidden-india': () => loadCatalogue('hidden-india'),
  '#/listing': () => loadListingDetail(),
  '#/bookings': () => loadBookings(),
  '#/green-points': () => loadGreenPoints(),
  '#/kawach': () => loadKawach(),
  '#/profile': () => loadProfileDashboard(),
  '#/profile/history': () => loadTravelHistory(),
  '#/owner/reservations': () => loadOwnerReservations(),
  '#/owner/rewards': () => loadOwnerRewards(),
};

function render() {
  let route = (location.hash || '#/role').split('?')[0];
  if (!ROUTES[route]) route = '#/role';

  // gate: known app screens require login
  const publicRoutes = ['#/role', '#/login', '#/signup'];
  if (!publicRoutes.includes(route) && !isLoggedIn()) {
    location.hash = '#/login';
    return;
  }

  const ownerRoutes = ['#/owner/reservations', '#/owner/rewards'];
  const touristOnlyRoutes = [
    '#/atithi', '#/heritage', '#/bookings', '#/booking', '#/green-points',
    '#/kawach', '#/help', '#/profile/history',
  ];
  const isOwner = State.user?.role === 'hotel_owner' || State.user?.role === 'homestay_owner';
  if ((ownerRoutes.includes(route) && !isOwner) || (touristOnlyRoutes.includes(route) && isOwner)) {
    location.hash = '#/home';
    return;
  }

  if (route !== '#/home') State.editingOwnerListingId = null;
  document.getElementById('app').innerHTML = ROUTES[route]();
  if (route !== '#/search') State.pendingCatalogueSearch = null;
  State.lastRoute = route;
  if (AFTER_RENDER[route]) AFTER_RENDER[route]();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', () => {
  const route = (location.hash || '#/role').split('?')[0];
  if (State.lastRoute === '#/heritage' && route !== '#/heritage') clearHeritageLens();
  if (State.navigatingBack || State.skipRouteHistoryOnce) {
    State.navigatingBack = false;
    State.skipRouteHistoryOnce = false;
  } else if (State.lastRoute && State.lastRoute !== route) {
    State.routeHistory.push(State.lastRoute);
    if (State.routeHistory.length > 30) State.routeHistory.shift();
  }
  render();
});
window.addEventListener('DOMContentLoaded', () => {
  applyTheme(State.theme);
  if (!location.hash) location.hash = isLoggedIn() ? '#/home' : '#/role';
  render();
});
