// ============================================
//  MediConnect — main.js  (FIXED - no duplicates)
// ============================================

var RAZORPAY_KEY = 'rzp_live_SZO90FLpqPfJwY';

// ── Razorpay ──
function openRazorpayCheckout(opts) {
  function launch() {
    var user = getUser() || {};
    var options = {
      key:         RAZORPAY_KEY,
      amount:      Math.round(opts.amount * 100),
      currency:    'INR',
      name:        'MediConnect',
      description: opts.description || 'MediConnect Service',
      image:       'assets/logo.png',
      prefill: {
        name:    opts.name  || user.name  || '',
        contact: opts.phone || user.phone || '',
        email:   opts.email || user.email || 'patient@mediconnect.in'
      },
      theme: { color: '#0057b8' },
      modal: { ondismiss: function() { showToast('Payment cancelled.', 'error'); } },
      handler: function(response) {
        showToast('Payment successful!');
        if (opts.onSuccess) opts.onSuccess(response.razorpay_payment_id);
      }
    };
    var rzp = new Razorpay(options);
    rzp.on('payment.failed', function(r) {
      showToast('Payment failed: ' + r.error.description, 'error');
      if (opts.onFailure) opts.onFailure(r.error);
    });
    rzp.open();
  }
  if (typeof Razorpay === 'undefined') {
    var s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = launch;
    s.onerror = function() { showToast('Payment gateway unavailable.', 'error'); };
    document.head.appendChild(s);
  } else { launch(); }
}

// ── Toast ──
function showToast(msg, type) {
  var t = document.getElementById('mc-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'mc-toast';
    t.style.cssText = 'position:fixed;bottom:100px;left:50%;transform:translateX(-50%);padding:12px 24px;border-radius:50px;font-weight:700;font-size:.9rem;z-index:99999;box-shadow:0 4px 20px rgba(0,0,0,.2);transition:opacity .4s;white-space:nowrap;pointer-events:none;color:white;';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.background = (type === 'error') ? '#dc2626' : '#16a34a';
  t.style.opacity = '1';
  clearTimeout(t._t);
  t._t = setTimeout(function() { t.style.opacity = '0'; }, 3500);
}
function showSuccessToast(msg) { showToast(msg); }

// ── Homepage doctor cards — targets id="top-doctors-grid" ──
function renderHomeDoctors() {
  var grid = document.getElementById('top-doctors-grid');
  if (!grid) return;
  var adminDoctors = JSON.parse(localStorage.getItem('mediconnect_doctors') || '[]');
  var DEFAULT = [
    { name:'Dr. Arjun Sharma', spec:'Cardiologist',      city:'Silchar',  exp:'12', fee:'800',  rating:'4.9', available:'true',  clinic:'Apollo Heart Clinic', photo:'' },
    { name:'Dr. Priya Nath',   spec:'Dermatologist',     city:'Guwahati', exp:'8',  fee:'600',  rating:'4.7', available:'true',  clinic:'Skin & Glow Centre',  photo:'' },
    { name:'Dr. Sunita Das',   spec:'Gynecologist',      city:'Delhi',    exp:'10', fee:'900',  rating:'4.9', available:'true',  clinic:'Motherhood Hospital', photo:'' },
    { name:'Dr. Rahul Verma',  spec:'Neurologist',       city:'Mumbai',   exp:'15', fee:'1200', rating:'4.8', available:'false', clinic:'NeuroCare Institute', photo:'' },
  ];
  var doctors = (adminDoctors.length ? adminDoctors : DEFAULT).slice(0, 4);
  var colors  = ['#0057b8','#17a2b8','#28a745','#6f42c1'];
  grid.innerHTML = doctors.map(function(d, i) {
    var init   = (d.name||'Dr').split(' ').map(function(w){return w[0];}).join('').slice(0,2).toUpperCase();
    var stars  = '★'.repeat(Math.round(parseFloat(d.rating||4))) + '☆'.repeat(5-Math.round(parseFloat(d.rating||4)));
    var avail  = d.available === 'true' || d.available === true;
    return '<div class="col-md-6 col-lg-3">' +
      '<div class="mc-card doctor-card h-100 text-center" style="cursor:pointer;transition:transform .2s;"' +
        ' onmouseover="this.style.transform=\'translateY(-4px)\'" onmouseout="this.style.transform=\'translateY(0)\'"' +
        ' onclick="window.location.href=\'doctors.html\'">' +
        '<div style="width:72px;height:72px;border-radius:50%;background:' + colors[i%4] + ';display:flex;align-items:center;justify-content:center;font-size:1.3rem;font-weight:800;color:white;margin:0 auto 14px;overflow:hidden;">' +
          (d.photo ? '<img src="' + d.photo + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>' : init) +
        '</div>' +
        '<h6 class="fw-800 mb-1">' + d.name + '</h6>' +
        '<span style="background:var(--primary-light);color:var(--primary);padding:2px 10px;border-radius:20px;font-size:.75rem;font-weight:700;">' + d.spec + '</span>' +
        '<div class="text-muted small mt-1" style="font-size:.78rem;"><i class="fas fa-hospital me-1" style="color:var(--primary)"></i>' + (d.clinic||'—') + '</div>' +
        '<div class="mt-2 mb-1" style="color:#f59e0b;">' + stars + ' <span class="fw-700 text-dark" style="font-size:.85rem;">' + (d.rating||'4.5') + '</span></div>' +
        '<div class="text-muted small mb-2"><i class="fas fa-map-marker-alt me-1"></i>' + d.city + ' · ' + d.exp + ' yrs</div>' +
        '<div class="d-flex justify-content-between align-items-center mt-2 px-1">' +
          '<span style="color:' + (avail?'#28a745':'#dc3545') + ';font-size:.78rem;font-weight:700;">' +
            '<i class="fas fa-circle" style="font-size:.4rem;vertical-align:middle;"></i> ' + (avail?'Available':'Unavailable') +
          '</span>' +
          '<strong style="color:var(--primary);">₹' + d.fee + '</strong>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

// ── Counter ──
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(function(el) {
    var target = parseInt(el.getAttribute('data-count'));
    var current = 0;
    var step = Math.ceil(target / 60);
    var timer = setInterval(function() {
      current = Math.min(current + step, target);
      el.textContent = current.toLocaleString() + '+';
      if (current >= target) clearInterval(timer);
    }, 25);
  });
}

// ── Search (homepage only, called by onclick) ──
function searchDoctors() {
  var q    = document.getElementById('searchDoc')  ? document.getElementById('searchDoc').value.trim()  : '';
  var city = document.getElementById('searchCity') ? document.getElementById('searchCity').value         : '';
  var spec = document.getElementById('searchSpec') ? document.getElementById('searchSpec').value         : '';
  var params = new URLSearchParams();
  if (q)    params.set('search', q);
  if (city) params.set('city', city);
  if (spec) params.set('spec', spec);
  window.location.href = 'doctors.html' + (params.toString() ? '?' + params.toString() : '');
}
function searchMedicine() {
  var q = document.getElementById('searchMed') ? document.getElementById('searchMed').value.trim() : '';
  window.location.href = 'medicines.html' + (q ? '?search=' + encodeURIComponent(q) : '');
}
function searchTest() {
  var q = document.getElementById('searchTest') ? document.getElementById('searchTest').value.trim() : '';
  window.location.href = 'tests.html' + (q ? '?search=' + encodeURIComponent(q) : '');
}

// ── Init ──
document.addEventListener('DOMContentLoaded', function() {
  renderHomeDoctors();

  // Counter animation — fire immediately if visible, else on scroll
  var bar = document.querySelector('.stats-bar');
  if (bar) {
    var seen = false;
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting && !seen) { seen = true; animateCounters(); }
      });
    }, { threshold: 0.1 });
    observer.observe(bar);
    // Also fire immediately in case element is already in view on page load
    var rect = bar.getBoundingClientRect();
    if (rect.top < window.innerHeight && !seen) { seen = true; animateCounters(); }
  }

  // Enter key support for search
  var searches = {
    searchDoc:  searchDoctors,
    searchMed:  searchMedicine,
    searchTest: searchTest
  };
  Object.keys(searches).forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('keydown', function(e) {
      if (e.key === 'Enter') searches[id]();
    });
  });
});