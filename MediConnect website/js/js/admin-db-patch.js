// ============================================================
//  MediConnect — admin-db-patch.js
//  Add this script at the BOTTOM of admin.html before </body>
//  It patches the admin functions to load from Supabase
// ============================================================

// ── Patch renderBookings to load from Supabase ──────────────
var _origRenderBookings = typeof renderBookings === 'function' ? renderBookings : null;

async function renderBookings() {
  var tbody = document.getElementById('bookingsTable');
  if (!tbody) return;

  // Show loading
  tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;padding:20px;color:#64748b;">Loading from database…</td></tr>';

  var rows = [];

  // Try Supabase first
  if (typeof dbGetAllBookings !== 'undefined') {
    try {
      var dbRows = await dbGetAllBookings();
      rows = dbRows.map(function(b) {
        return {
          name:       b.user_name,
          phone:      b.user_phone,
          doctor:     b.doctor_name,
          clinic:     b.clinic,
          spec:       b.doctor_spec,
          date:       b.date,
          slot:       b.slot,
          amount:     b.platform_fee,
          doctorFee:  b.doctor_fee,
          paymentId:  b.payment_id,
          status:     b.status,
          bookedAt:   b.booked_at,
          id:         b.id
        };
      });
    } catch(e) {
      console.warn('DB bookings load failed:', e);
    }
  }

  // Merge with localStorage
  var lsRows = JSON.parse(localStorage.getItem('mediconnect_bookings') || '[]');
  lsRows.forEach(function(b) {
    var exists = rows.find(function(r){ return r.paymentId && r.paymentId === b.paymentId; });
    if (!exists) rows.push(b);
  });

  // Sort newest first
  rows.sort(function(a,b){ return new Date(b.bookedAt||b.date||0) - new Date(a.bookedAt||a.date||0); });

  var q = (document.getElementById('bookingSearch')?.value||'').toLowerCase();
  if (q) rows = rows.filter(function(b){
    return (b.name||'').toLowerCase().includes(q) || (b.doctor||'').toLowerCase().includes(q);
  });

  tbody.innerHTML = rows.length
    ? rows.map(function(b,i) {
        return '<tr>' +
          '<td>' + (i+1) + '</td>' +
          '<td>' + (b.name||'—') + '</td>' +
          '<td>' + (b.phone||'—') + '</td>' +
          '<td>' + (b.doctor||'—') + (b.clinic?'<br/><span style="font-size:.72rem;color:#64748b">'+b.clinic+'</span>':'') + '</td>' +
          '<td>' + fmt(b.date) + '</td>' +
          '<td>' + (b.slot||'—') + '</td>' +
          '<td><strong style="color:#4ade80">₹' + (b.amount||59) + '</strong></td>' +
          '<td><span style="font-size:.78rem;color:#64748b">₹' + (b.doctorFee||'—') + ' at clinic</span></td>' +
          '<td style="font-family:monospace;font-size:.75rem;color:#94a3b8">' + (b.paymentId||'—') + '</td>' +
          '<td><span class="badge-pill badge-success">Confirmed</span></td>' +
          '<td><button class="btn-sm btn-delete" onclick="deleteBookingRow(' + i + ')"><i class="fas fa-trash"></i></button></td>' +
        '</tr>';
      }).join('')
    : '<tr><td colspan="11" class="empty-state"><i class="fas fa-calendar"></i>No bookings yet.</td></tr>';

  // Update overview count
  var el = document.getElementById('totalBookings');
  if (el) el.textContent = rows.length;
}

function deleteBookingRow(i) {
  if (!confirm('Delete this booking record?')) return;
  var rows = JSON.parse(localStorage.getItem('mediconnect_bookings') || '[]');
  rows.splice(i, 1);
  localStorage.setItem('mediconnect_bookings', JSON.stringify(rows));
  renderBookings();
}

// ── Patch renderTests ─────────────────────────────────────────
async function renderTests() {
  var tbody = document.getElementById('testsTable');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#64748b;">Loading…</td></tr>';

  var rows = [];
  if (typeof dbGetAllTestBookings !== 'undefined') {
    try {
      var dbRows = await dbGetAllTestBookings();
      rows = dbRows.map(function(t) {
        return {
          name:           t.user_name,
          phone:          t.user_phone,
          test:           t.test_name,
          category:       t.category,
          date:           t.date,
          homeCollection: t.home_collection,
          amount:         t.amount,
          paymentId:      t.payment_id,
          bookedAt:       t.booked_at
        };
      });
    } catch(e) { console.warn('DB tests load failed:', e); }
  }

  var lsRows = JSON.parse(localStorage.getItem('mediconnect_test_bookings') || '[]');
  lsRows.forEach(function(t) {
    var exists = rows.find(function(r){ return r.paymentId && r.paymentId === t.paymentId; });
    if (!exists) rows.push(t);
  });

  tbody.innerHTML = rows.length
    ? rows.map(function(t,i) {
        return '<tr>' +
          '<td>' + (i+1) + '</td>' +
          '<td>' + (t.name||'—') + '</td>' +
          '<td>' + (t.phone||'—') + '</td>' +
          '<td>' + (t.test||'—') + '</td>' +
          '<td>' + fmt(t.date) + '</td>' +
          '<td>' + (t.homeCollection?'🏠 Home':'🏥 Lab') + '</td>' +
          '<td><strong style="color:#4ade80">₹' + (t.amount||'—') + '</strong></td>' +
          '<td style="font-family:monospace;font-size:.75rem;color:#94a3b8">' + (t.paymentId||'—') + '</td>' +
          '<td><span class="badge-pill badge-success">Booked</span></td>' +
        '</tr>';
      }).join('')
    : '<tr><td colspan="9" class="empty-state"><i class="fas fa-vial"></i>No test bookings.</td></tr>';

  var el = document.getElementById('totalTests');
  if (el) el.textContent = rows.length;
}

// ── Patch renderOrders ────────────────────────────────────────
async function renderOrders() {
  var tbody = document.getElementById('ordersTable');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:#64748b;">Loading…</td></tr>';

  var rows = [];
  if (typeof dbGetAllOrders !== 'undefined') {
    try {
      var dbRows = await dbGetAllOrders();
      rows = dbRows.map(function(o) {
        return {
          name:      o.user_name,
          phone:     o.user_phone,
          items:     o.items,
          total:     o.total,
          paymentId: o.payment_id,
          date:      o.ordered_at
        };
      });
    } catch(e) { console.warn('DB orders load failed:', e); }
  }

  var lsRows = JSON.parse(localStorage.getItem('mediconnect_orders') || '[]');
  lsRows.forEach(function(o) {
    var exists = rows.find(function(r){ return r.paymentId && r.paymentId === o.paymentId; });
    if (!exists) rows.push(o);
  });

  tbody.innerHTML = rows.length
    ? rows.map(function(o,i) {
        var itemList = Array.isArray(o.items)
          ? o.items.map(function(it){ return (it.name||it) + '×' + (it.qty||1); }).join(', ')
          : (o.items || '—');
        return '<tr>' +
          '<td>' + (i+1) + '</td>' +
          '<td>' + (o.name||'—') + '</td>' +
          '<td>' + (o.phone||'—') + '</td>' +
          '<td style="font-size:.82rem;">' + itemList + '</td>' +
          '<td><strong style="color:#4ade80">₹' + (o.total||'—') + '</strong></td>' +
          '<td style="font-family:monospace;font-size:.75rem;color:#94a3b8">' + (o.paymentId||'—') + '</td>' +
          '<td>' + fmt(o.date) + '</td>' +
        '</tr>';
      }).join('')
    : '<tr><td colspan="7" class="empty-state"><i class="fas fa-box-open"></i>No orders.</td></tr>';

  var el = document.getElementById('totalOrders');
  if (el) el.textContent = rows.length;
}

// ── Patch renderUsers ─────────────────────────────────────────
async function renderUsers() {
  var tbody = document.getElementById('usersTable');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:#64748b;">Loading…</td></tr>';

  var users = [];
  if (typeof dbGetAllUsers !== 'undefined') {
    try {
      var dbUsers = await dbGetAllUsers();
      users = dbUsers;
    } catch(e) { console.warn('DB users load failed:', e); }
  }

  // Merge with localStorage users
  var lsUsers = JSON.parse(localStorage.getItem('mc_users') || '[]');
  lsUsers.forEach(function(u) {
    var exists = users.find(function(r){
      return (r.email && r.email === u.email) || (r.phone && r.phone === u.phone);
    });
    if (!exists) users.push(u);
  });

  tbody.innerHTML = users.length
    ? users.map(function(u,i) {
        var isGoogle = u.google_id || u.googleId;
        return '<tr>' +
          '<td>' + (i+1) + '</td>' +
          '<td>' + (u.name||'—') + '</td>' +
          '<td>' + (u.phone||'—') + '</td>' +
          '<td>' + (u.email||'—') + '</td>' +
          '<td><span style="background:' + (isGoogle?'#1e3a5f':'#1a3a2a') + ';color:' + (isGoogle?'#60a5fa':'#4ade80') + ';padding:2px 8px;border-radius:10px;font-size:.72rem;font-weight:700;">' + (isGoogle?'🔵 Google':'📧 Email') + '</span></td>' +
          '<td style="font-family:monospace;font-size:.78rem;color:#94a3b8">' + (isGoogle?'(Google Login)':(u.password||'—')) + '</td>' +
          '<td>' + fmt(u.joined_at||u.joined) + '</td>' +
        '</tr>';
      }).join('')
    : '<tr><td colspan="7" class="empty-state"><i class="fas fa-user-slash"></i>No users yet.</td></tr>';

  var el = document.getElementById('totalUsers');
  if (el) el.textContent = users.length;

  // Login log
  var logBody = document.getElementById('loginsTable');
  if (logBody) {
    var logins = JSON.parse(localStorage.getItem('mediconnect_login_log') || '[]');
    logBody.innerHTML = logins.length
      ? logins.map(function(l,i) {
          return '<tr><td>' + (i+1) + '</td><td>' + l.name + '</td><td>' + l.phone + '</td><td>' + fmt(l.time) + '</td></tr>';
        }).join('')
      : '<tr><td colspan="4" class="empty-state"><i class="fas fa-sign-in-alt"></i>No logins yet.</td></tr>';
  }
}

// ── Patch renderOverview to use real counts ───────────────────
async function renderOverview() {
  // Show loading spinners in stats
  ['totalBookings','totalOrders','totalTests','totalUsers','totalRevenue'].forEach(function(id){
    var el = document.getElementById(id);
    if (el) el.textContent = '…';
  });

  var bookings = [], orders = [], tests = [], users = [];

  try {
    if (typeof dbGetAllBookings !== 'undefined')     bookings = await dbGetAllBookings();
    if (typeof dbGetAllOrders !== 'undefined')       orders   = await dbGetAllOrders();
    if (typeof dbGetAllTestBookings !== 'undefined') tests    = await dbGetAllTestBookings();
    if (typeof dbGetAllUsers !== 'undefined')        users    = await dbGetAllUsers();
  } catch(e) { console.warn('DB overview load failed:', e); }

  // Merge with localStorage
  bookings = bookings.concat(JSON.parse(localStorage.getItem('mediconnect_bookings')||'[]'));
  orders   = orders.concat(JSON.parse(localStorage.getItem('mediconnect_orders')||'[]'));
  tests    = tests.concat(JSON.parse(localStorage.getItem('mediconnect_test_bookings')||'[]'));
  users    = users.concat(JSON.parse(localStorage.getItem('mc_users')||'[]'));

  var revenue = 0;
  bookings.forEach(function(b){ revenue += parseFloat(b.amount||b.platform_fee||59); });
  orders.forEach(function(o){   revenue += parseFloat(o.total||0); });
  tests.forEach(function(t){    revenue += parseFloat(t.amount||0); });

  var set = function(id, val) { var el = document.getElementById(id); if (el) el.textContent = val; };
  set('totalBookings', bookings.length);
  set('totalOrders',   orders.length);
  set('totalTests',    tests.length);
  set('totalUsers',    users.length);
  set('totalRevenue',  '₹' + Math.round(revenue).toLocaleString('en-IN'));
}

console.log('✅ Admin DB patch loaded');