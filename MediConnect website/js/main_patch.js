// ════════════════════════════════════════════════════════════
//  MEDICONNECT — AUTH NAVBAR & BOOKING VALIDATION PATCH
//  Paste this ENTIRE block at the TOP of your existing js/main.js
// ════════════════════════════════════════════════════════════

// ── 1. Navbar: Show Dashboard only after login ─────────────────────────────
(function updateNavbar() {
  const user = JSON.parse(localStorage.getItem('mediconnect_user') || 'null');
  const navLinks = document.getElementById('navLinks');
  if (!navLinks) return;

  // Remove any existing Dashboard / Login / Logout links first (idempotent)
  ['nav-dashboard-link','nav-login-link','nav-logout-link','nav-admin-link'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });

  if (user) {
    // Logged-in user → show Dashboard + Logout
    const dashLink = document.createElement('a');
    dashLink.href = user.role === 'admin' ? 'admin.html' : 'dashboard.html';
    dashLink.id   = 'nav-dashboard-link';
    dashLink.textContent = user.role === 'admin' ? '⚙ Admin' : '📋 Dashboard';
    navLinks.appendChild(dashLink);

    const logoutBtn = document.createElement('a');
    logoutBtn.href    = '#';
    logoutBtn.id      = 'nav-logout-link';
    logoutBtn.textContent = `Logout (${user.name.split(' ')[0]})`;
    logoutBtn.style.cssText = 'color:#e53e3e;cursor:pointer';
    logoutBtn.addEventListener('click', e => {
      e.preventDefault();
      localStorage.removeItem('mediconnect_user');
      localStorage.removeItem('mediconnect_admin');
      window.location.href = 'login.html';
    });
    navLinks.appendChild(logoutBtn);
  } else {
    // Guest → show Login link
    const loginLink = document.createElement('a');
    loginLink.href = 'login.html';
    loginLink.id   = 'nav-login-link';
    loginLink.textContent = '🔐 Login';
    navLinks.appendChild(loginLink);
  }
})();

// ── 2. Booking Modal: Required-field validation ─────────────────────────────
//  Called by the Book Appointment submit button.
//  Replace / augment your existing bookAppointment() or confirmBooking() function.
function validateAndBook(doctorName) {
  const nameEl  = document.getElementById('bookingName')  || document.getElementById('patientName');
  const phoneEl = document.getElementById('bookingPhone') || document.getElementById('patientPhone');
  const dateEl  = document.getElementById('bookingDate')  || document.getElementById('appointmentDate');
  const slotEl  = document.querySelector('.time-slot.selected') || document.getElementById('selectedSlot');

  let valid = true;

  // Clear previous errors
  [nameEl, phoneEl, dateEl].forEach(el => { if (el) el.style.borderColor = ''; });

  if (!nameEl || !nameEl.value.trim()) {
    if (nameEl) { nameEl.style.borderColor = '#e53e3e'; nameEl.placeholder = '⚠ Name is required'; }
    valid = false;
  }
  if (!phoneEl || !phoneEl.value.trim().replace(/\D/g,'').length < 10) {
    if (phoneEl) { phoneEl.style.borderColor = '#e53e3e'; phoneEl.placeholder = '⚠ Valid phone required'; }
    valid = false;
  }
  if (!dateEl || !dateEl.value) {
    if (dateEl) { dateEl.style.borderColor = '#e53e3e'; }
    valid = false;
  }
  if (!slotEl) {
    showToast('⚠ Please select a time slot.', 'error');
    valid = false;
  }

  if (!valid) {
    showToast('Please fill all required fields before booking.', 'error');
    return false;
  }

  // ── Save booking to localStorage (picked up by Admin Dashboard) ──
  const bookings = JSON.parse(localStorage.getItem('mediconnect_bookings') || '[]');
  const user     = JSON.parse(localStorage.getItem('mediconnect_user') || '{}');
  bookings.unshift({
    name   : nameEl.value.trim(),
    phone  : phoneEl.value.trim(),
    doctor : doctorName || 'Unknown',
    date   : dateEl.value,
    slot   : slotEl.textContent || slotEl.value || '—',
    bookedAt: new Date().toISOString(),
    userId : user.phone || 'guest'
  });
  localStorage.setItem('mediconnect_bookings', JSON.stringify(bookings));

  showToast('✅ Appointment booked successfully!', 'success');
  return true;
}

// ── 3. Save prescription upload (so Admin Dashboard can see it) ────────────
function savePrescriptionUpload(fileInput, patientName, patientPhone, note) {
  if (!fileInput || !fileInput.files[0]) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    const prescriptions = JSON.parse(localStorage.getItem('mediconnect_prescriptions') || '[]');
    prescriptions.unshift({
      name  : patientName  || 'Unknown',
      phone : patientPhone || '—',
      note  : note         || '',
      image : e.target.result,
      date  : new Date().toISOString()
    });
    localStorage.setItem('mediconnect_prescriptions', JSON.stringify(prescriptions));
  };
  reader.readAsDataURL(fileInput.files[0]);
}

// ── 4. Save medicine order (so Admin Dashboard can see it) ─────────────────
function saveMedicineOrder(cartItems, total) {
  const user   = JSON.parse(localStorage.getItem('mediconnect_user') || '{}');
  const orders = JSON.parse(localStorage.getItem('mediconnect_orders') || '[]');
  orders.unshift({
    name  : user.name  || 'Guest',
    phone : user.phone || '—',
    items : cartItems,
    total : total,
    date  : new Date().toISOString()
  });
  localStorage.setItem('mediconnect_orders', JSON.stringify(orders));
}

// ── 5. Save test booking (so Admin Dashboard can see it) ───────────────────
function saveTestBooking(testName, patientName, patientPhone, date, homeCollection) {
  const testBookings = JSON.parse(localStorage.getItem('mediconnect_test_bookings') || '[]');
  testBookings.unshift({
    test           : testName,
    name           : patientName,
    phone          : patientPhone,
    date           : date,
    homeCollection : homeCollection,
    bookedAt       : new Date().toISOString()
  });
  localStorage.setItem('mediconnect_test_bookings', JSON.stringify(testBookings));
}

// ── Utility: Toast (if not already defined in your main.js) ───────────────
if (typeof showToast === 'undefined') {
  function showToast(message, type='success') {
    let toast = document.getElementById('global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'global-toast';
      toast.style.cssText = 'position:fixed;bottom:28px;right:28px;padding:14px 22px;border-radius:12px;font-weight:600;font-size:.9rem;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,.2);transition:opacity .3s;max-width:340px';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.background = type==='success' ? '#16a34a' : '#dc2626';
    toast.style.color = '#fff';
    toast.style.opacity = '1';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { toast.style.opacity='0'; }, 3500);
  }
}
