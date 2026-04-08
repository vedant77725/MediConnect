// ============================================================
//  MediConnect — dashboard.js  (Supabase version)
//  Loads patient history from DB, falls back to localStorage
// ============================================================

document.addEventListener('DOMContentLoaded', async function() {
  // ── Auth guard ──
  if (!isLoggedIn()) {
    localStorage.setItem('mc_return_url', 'dashboard.html');
    window.location.href = 'login.html';
    return;
  }

  var user = getUser();
  if (!user) return;

  // Fill sidebar
  var nameEl   = document.getElementById('dash-username');
  var emailEl  = document.getElementById('dash-email');
  var avatarEl = document.getElementById('dash-avatar');

  if (nameEl)  nameEl.textContent  = user.name  || 'Patient';
  if (emailEl) emailEl.textContent = user.email || user.phone || '—';
  if (avatarEl) {
    if (user.photo) {
      avatarEl.innerHTML = '<img src="' + user.photo + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>';
    } else {
      avatarEl.textContent = (user.name || 'P')[0].toUpperCase();
    }
  }

  // Pre-fill profile form
  var set = function(id, val) { var el = document.getElementById(id); if (el && val) el.value = val; };
  set('profile-name',  user.name);
  set('profile-email', user.email);
  set('profile-phone', user.phone);
  set('profile-dob',   user.dob);
  set('profile-blood', user.blood);
  set('profile-city',  user.city);

  // ── Load history from Supabase if available, else localStorage ──
  var history = [];

  if (typeof dbGetUserHistory !== 'undefined' && (user.email || user.phone)) {
    try {
      // Show loading state
      var actEl = document.getElementById('recent-activity');
      if (actEl) actEl.innerHTML = '<div class="text-center py-3"><div class="mc-spinner"></div><p class="text-muted mt-2">Loading your history…</p></div>';

      history = await dbGetUserHistory(user.email || user.phone);

      // Merge with localStorage (in case some entries only in localStorage)
      var localHistory = getUserHistory();
      localHistory.forEach(function(lh) {
        var alreadyExists = history.find(function(h) { return h.txnId && h.txnId === lh.txnId; });
        if (!alreadyExists) history.push(lh);
      });
      history.sort(function(a,b) { return new Date(b.savedAt||0) - new Date(a.savedAt||0); });

    } catch(e) {
      console.warn('DB history load failed, using localStorage:', e);
      history = getUserHistory();
    }
  } else {
    history = getUserHistory();
  }

  // ── Fill overview stats ──
  var appts = history.filter(function(h){ return h.type === 'doctor'; });
  var meds  = history.filter(function(h){ return h.type === 'medicine'; });
  var tests = history.filter(function(h){ return h.type === 'test'; });
  var total = history.reduce(function(s,h){ return s + (parseFloat(h.amount)||0); }, 0);

  var setCount = function(id, val) { var el = document.getElementById(id); if (el) el.textContent = val; };
  setCount('dash-appt-count',  appts.length);
  setCount('dash-med-count',   meds.length);
  setCount('dash-test-count',  tests.length);
  setCount('dash-total-spend', '₹' + total);

  // ── Recent activity ──
  var actEl = document.getElementById('recent-activity');
  if (actEl) {
    if (history.length > 0) {
      actEl.classList.add('timeline');
      actEl.innerHTML = history.slice(0, 5).map(function(h) {
        return '<div class="timeline-item">' +
          '<div class="timeline-dot"></div>' +
          '<div>' +
            '<strong>' + (h.label || h.service || '—') + '</strong>' +
            '<div class="text-muted small">' + (h.sub || '') + ' &bull; ₹' + (h.amount || 0) + ' &bull; <span style="color:var(--secondary);">Paid ✓</span></div>' +
            '<div class="text-muted small" style="font-size:.72rem;">' + (h.savedAt ? new Date(h.savedAt).toLocaleString('en-IN') : '') + '</div>' +
          '</div>' +
        '</div>';
      }).join('');
    } else {
      actEl.innerHTML = '<p class="text-muted text-center py-3">No activity yet. Book a service to get started!</p>';
    }
  }

  // Store history in component scope for section loading
  window._dashHistory = history;
});

function showSection(name, link) {
  document.querySelectorAll('[id^="section-"]').forEach(function(s){ s.style.display='none'; });
  var target = document.getElementById('section-' + name);
  if (target) target.style.display = 'block';
  document.querySelectorAll('.sidebar-nav a').forEach(function(a){ a.classList.remove('active'); });
  if (link) link.classList.add('active');
  if (name !== 'overview') loadSection(name);
}

function loadSection(name) {
  var history = window._dashHistory || getUserHistory();
  var appts   = history.filter(function(h){ return h.type === 'doctor'; });
  var meds    = history.filter(function(h){ return h.type === 'medicine'; });
  var tests   = history.filter(function(h){ return h.type === 'test'; });

  if (name === 'appointments') {
    var el = document.getElementById('appointments-list');
    if (el) el.innerHTML = appts.length
      ? appts.map(function(h){ return historyCard(h, 'blue'); }).join('')
      : emptyState('No appointments yet.', 'doctors.html', 'Book a Doctor');
  }
  if (name === 'orders') {
    var el = document.getElementById('orders-list');
    if (el) el.innerHTML = meds.length
      ? meds.map(function(h){ return historyCard(h, 'green'); }).join('')
      : emptyState('No medicine orders yet.', 'medicines.html', 'Order Medicine');
  }
  if (name === 'tests') {
    var el = document.getElementById('tests-list');
    if (el) el.innerHTML = tests.length
      ? tests.map(function(h){ return historyCard(h, 'orange'); }).join('')
      : emptyState('No tests booked yet.', 'tests.html', 'Book a Test');
  }
  if (name === 'receipts') {
    var el = document.getElementById('receipts-list');
    if (el) el.innerHTML = history.length
      ? history.map(function(h) {
          return '<div class="mc-card mb-3 d-flex justify-content-between align-items-center flex-wrap gap-3">' +
            '<div>' +
              '<strong>' + (h.label || h.service || '—') + '</strong>' +
              '<div class="text-muted small">' + (h.sub||'') + ' &bull; ' + (h.date||'') + '</div>' +
              '<div style="font-family:monospace;font-size:.72rem;color:var(--text-muted);">' + (h.txnId||'—') + '</div>' +
            '</div>' +
            '<div class="text-center">' +
              '<strong style="color:var(--primary);">₹' + (h.amount||0) + '</strong>' +
              '<div class="badge-green small mt-1">Paid ✓</div>' +
            '</div>' +
            (h.receiptData
              ? '<button class="btn-outline-mc" onclick=\'viewReceipt(' + JSON.stringify(JSON.stringify(h.receiptData)) + ')\' style="padding:8px 16px;font-size:.82rem;"><i class="fas fa-receipt me-1"></i>View</button>'
              : '') +
          '</div>';
        }).join('')
      : emptyState('No receipts yet.', 'index.html', 'Start Booking');
  }
}

function viewReceipt(jsonStr) {
  localStorage.setItem('mc_last_receipt', jsonStr);
  window.location.href = 'receipt.html';
}

function historyCard(h, color) {
  var c = { blue: 'var(--primary)', green: 'var(--secondary)', orange: 'var(--accent)' };
  var icons = { doctor: 'fa-user-md', medicine: 'fa-pills', test: 'fa-flask' };
  return '<div class="mc-card mb-3" style="border-left:4px solid ' + c[color] + ';">' +
    '<div class="d-flex justify-content-between align-items-start flex-wrap gap-3">' +
      '<div class="d-flex align-items-center gap-3">' +
        '<div style="width:44px;height:44px;border-radius:50%;background:' + c[color] + '20;display:flex;align-items:center;justify-content:center;color:' + c[color] + ';">' +
          '<i class="fas ' + (icons[h.type] || 'fa-receipt') + '"></i>' +
        '</div>' +
        '<div>' +
          '<strong>' + (h.label || h.service || '—') + '</strong>' +
          '<div class="text-muted small">' + (h.sub||'') + ' &bull; ' + (h.date||'') + '</div>' +
          '<div class="text-muted small" style="font-family:monospace;font-size:.72rem;">' + (h.txnId||'') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="text-end">' +
        '<strong style="color:' + c[color] + ';">₹' + (h.amount||0) + '</strong>' +
        '<div class="badge-green small">Paid ✓</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function emptyState(msg, link, label) {
  return '<div class="text-center py-5">' +
    '<i class="fas fa-inbox fa-3x mb-3" style="color:var(--border);"></i>' +
    '<p class="text-muted">' + msg + '</p>' +
    '<a href="' + link + '" class="btn-primary-mc mt-2 d-inline-flex">' + label + '</a>' +
  '</div>';
}

function saveProfile() {
  var user = getUser() || {};
  var updated = Object.assign({}, user, {
    name:  document.getElementById('profile-name')?.value  || user.name,
    email: document.getElementById('profile-email')?.value || user.email,
    phone: document.getElementById('profile-phone')?.value || user.phone,
    dob:   document.getElementById('profile-dob')?.value   || user.dob,
    blood: document.getElementById('profile-blood')?.value || user.blood,
    city:  document.getElementById('profile-city')?.value  || user.city,
  });
  saveUser(updated);

  // Sync to Supabase
  syncUserToDB(updated);

  // Update localStorage users list
  var users = JSON.parse(localStorage.getItem('mc_users') || '[]');
  var idx = users.findIndex(function(u){ return u.email === updated.email || u.phone === updated.phone; });
  if (idx >= 0) users[idx] = Object.assign(users[idx], updated);
  else users.unshift(Object.assign({}, updated, { joined: new Date().toISOString() }));
  localStorage.setItem('mc_users', JSON.stringify(users));

  var nameEl = document.getElementById('dash-username');
  if (nameEl) nameEl.textContent = updated.name;
  alert('✅ Profile saved!');
}

function logout() {
  if (confirm('Log out of MediConnect?')) mcLogout();
}