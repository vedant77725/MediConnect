// ============================================================
//  MediConnect — auth.js  (Supabase version)
//  Works with localStorage as fallback if DB unavailable
// ============================================================

function getUser() {
  return JSON.parse(localStorage.getItem('mc_user') || 'null');
}
function saveUser(u) {
  localStorage.setItem('mc_user', JSON.stringify(u));
  localStorage.setItem('mc_logged_in', 'true');
}
function isLoggedIn() {
  return !!getUser();
}
function mcLogout() {
  localStorage.removeItem('mc_user');
  localStorage.removeItem('mc_logged_in');
  localStorage.removeItem('mc_admin');
  window.location.href = 'index.html';
}

// ── History (localStorage + DB) ─────────────────────────────
function getUserHistory() {
  var user = getUser();
  if (!user) return [];
  var key = 'mc_history_' + (user.email || user.phone || 'guest');
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function saveToUserHistory(entry) {
  var user = getUser();
  if (!user) return;
  var key = 'mc_history_' + (user.email || user.phone || 'guest');
  var history = JSON.parse(localStorage.getItem(key) || '[]');
  history.unshift(Object.assign({}, entry, { savedAt: new Date().toISOString() }));
  localStorage.setItem(key, JSON.stringify(history));
}

// ── Save user to Supabase when they register/login ───────────
async function syncUserToDB(user) {
  if (typeof dbSaveUser === 'undefined') return; // supabase.js not loaded
  try {
    var dbUser = await dbSaveUser(user);
    if (dbUser && dbUser.id) {
      // Store db id on user object for future references
      user.db_id = dbUser.id;
      saveUser(user);
    }
  } catch(e) {
    console.warn('Could not sync user to DB:', e);
  }
}

// ── Save booking to Supabase ─────────────────────────────────
async function syncBookingToDB(booking) {
  if (typeof dbSaveBooking === 'undefined') return;
  try { await dbSaveBooking(booking); }
  catch(e) { console.warn('Could not sync booking:', e); }
}

async function syncOrderToDB(order) {
  if (typeof dbSaveOrder === 'undefined') return;
  try { await dbSaveOrder(order); }
  catch(e) { console.warn('Could not sync order:', e); }
}

async function syncTestBookingToDB(test) {
  if (typeof dbSaveTestBooking === 'undefined') return;
  try { await dbSaveTestBooking(test); }
  catch(e) { console.warn('Could not sync test booking:', e); }
}

// ── Also save admin users list to Supabase ───────────────────
function saveToMcUsers(user) {
  // localStorage (for admin panel display)
  var users = JSON.parse(localStorage.getItem('mc_users') || '[]');
  var idx = users.findIndex(function(u) {
    return u.email === user.email || u.phone === user.phone;
  });
  if (idx >= 0) {
    users[idx] = Object.assign(users[idx], user);
  } else {
    users.unshift(Object.assign({}, user, { joined: new Date().toISOString() }));
  }
  localStorage.setItem('mc_users', JSON.stringify(users));

  // Supabase (async, non-blocking)
  syncUserToDB(user);
}

// ── Navbar ───────────────────────────────────────────────────
function updateNavbar() {
  var user = getUser();

  var dashBtn  = document.getElementById('nav-dashboard-btn');
  var loginBtn = document.getElementById('nav-login-btn');

  if (dashBtn)  dashBtn.style.display  = user ? '' : 'none';
  if (loginBtn) loginBtn.style.display = user ? 'none' : '';

  document.querySelectorAll('.nav-dashboard-link').forEach(function(el) {
    el.style.display = user ? '' : 'none';
  });
  document.querySelectorAll('.nav-login-link').forEach(function(el) {
    el.style.display = user ? 'none' : '';
  });

  document.querySelectorAll('.nav-user-menu').forEach(function(el) {
    if (user) {
      el.style.display = '';
      el.innerHTML =
        '<div class="d-flex align-items-center gap-2">' +
          '<div style="width:34px;height:34px;border-radius:50%;background:var(--primary);color:white;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.85rem;overflow:hidden;flex-shrink:0;">' +
            (user.photo
              ? '<img src="' + user.photo + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>'
              : (user.name || 'U')[0].toUpperCase()) +
          '</div>' +
          '<span class="fw-700 d-none d-md-inline" style="font-size:.88rem;">' + (user.name || '').split(' ')[0] + '</span>' +
          '<button onclick="mcLogout()" style="background:#ef4444;border:none;border-radius:20px;color:white;padding:4px 12px;font-weight:700;font-size:.75rem;cursor:pointer;">Logout</button>' +
        '</div>';
    } else {
      el.style.display = 'none';
    }
  });

  if (user && loginBtn && !document.getElementById('nav-user-greeting')) {
    var greeting = document.createElement('div');
    greeting.id = 'nav-user-greeting';
    greeting.style.cssText = 'display:flex;align-items:center;gap:8px;';
    greeting.innerHTML =
      '<div style="width:32px;height:32px;border-radius:50%;background:var(--primary);color:white;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.82rem;overflow:hidden;">' +
        (user.photo
          ? '<img src="' + user.photo + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>'
          : (user.name || 'U')[0].toUpperCase()) +
      '</div>' +
      '<span class="fw-700 d-none d-md-inline" style="font-size:.85rem;color:var(--text-dark);">' + (user.name || '').split(' ')[0] + '</span>' +
      '<button onclick="mcLogout()" style="background:#ef4444;border:none;border-radius:20px;color:white;padding:4px 12px;font-weight:700;font-size:.75rem;cursor:pointer;">Logout</button>';
    loginBtn.parentNode.insertBefore(greeting, loginBtn);
  }
}

document.addEventListener('DOMContentLoaded', updateNavbar);