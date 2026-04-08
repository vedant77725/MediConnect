// ══════════════════════════════════════════════════════════
//  MediConnect — tests.js
//  Loads tests from admin localStorage → Razorpay → Receipt
// ══════════════════════════════════════════════════════════

const DEFAULT_TESTS = [
  { id:1,  name:'CBC – Complete Blood Count',      category:'Blood Tests', price:299,  mrp:450,  discount:10, emoji:'🩸', params:'28 parameters',  report:'Same day',  home:'true',  popular:true,  desc:'Checks RBC, WBC, platelets and haemoglobin levels.' },
  { id:2,  name:'Blood Sugar (Fasting & PP)',       category:'Blood Tests', price:199,  mrp:280,  discount:0,  emoji:'🩺', params:'2 parameters',   report:'3-4 hrs',   home:'true',  popular:true,  desc:'Measures blood glucose levels after fasting.' },
  { id:3,  name:'Thyroid Profile (TSH, T3, T4)',   category:'Hormone',     price:499,  mrp:700,  discount:10, emoji:'🦋', params:'3 parameters',   report:'Same day',  home:'true',  popular:true,  desc:'Evaluates thyroid function comprehensively.' },
  { id:4,  name:'Liver Function Test (LFT)',        category:'Blood Tests', price:599,  mrp:800,  discount:10, emoji:'💛', params:'12 parameters',  report:'Same day',  home:'true',  popular:false, desc:'Assesses liver health and enzyme levels.' },
  { id:5,  name:'Lipid Profile (Cholesterol)',      category:'Cardiac',     price:699,  mrp:950,  discount:15, emoji:'❤️', params:'6 parameters',   report:'Same day',  home:'true',  popular:false, desc:'Checks cholesterol and triglyceride levels.' },
  { id:6,  name:'HbA1c (Diabetes 3-month avg)',    category:'Blood Tests', price:399,  mrp:550,  discount:0,  emoji:'🩸', params:'1 parameter',    report:'Same day',  home:'true',  popular:true,  desc:'3-month average blood sugar — key diabetes marker.' },
  { id:7,  name:'Kidney Function Test (KFT)',       category:'Blood Tests', price:449,  mrp:600,  discount:0,  emoji:'🫘', params:'10 parameters',  report:'Same day',  home:'true',  popular:false, desc:'Checks kidney health including creatinine and urea.' },
  { id:8,  name:'Vitamin D3 Test',                 category:'Hormone',     price:899,  mrp:1200, discount:10, emoji:'☀️', params:'1 parameter',    report:'Same day',  home:'true',  popular:false, desc:'Checks deficiency of essential Vitamin D.' },
  { id:9,  name:'Urine Routine & Microscopy',      category:'Urine',       price:149,  mrp:200,  discount:0,  emoji:'🧪', params:'20 parameters',  report:'3-4 hrs',   home:'false', popular:false, desc:'Detects infections, kidney issues, and glucose.' },
  { id:10, name:'X-Ray (Digital)',                 category:'Imaging',     price:399,  mrp:600,  discount:0,  emoji:'🦴', params:'Digital Report', report:'1 hr',      home:'false', popular:true,  desc:'Diagnoses lung, heart and rib cage conditions.' },
  { id:11, name:'MRI Brain',                       category:'Imaging',     price:3999, mrp:5500, discount:5,  emoji:'🧠', params:'Full Scan',      report:'24 hrs',    home:'false', popular:false, desc:'Detailed imaging of brain structures.' },
  { id:12, name:'Full Body Checkup',               category:'Full Body',   price:1499, mrp:2500, discount:20, emoji:'🏃', params:'80+ parameters', report:'24 hrs',    home:'true',  popular:true,  desc:'70+ parameters including blood, urine, and thyroid.' },
  { id:13, name:'ECG (Electrocardiogram)',         category:'Cardiac',     price:299,  mrp:400,  discount:0,  emoji:'💓', params:'12-lead ECG',    report:'1 hr',      home:'false', popular:false, desc:'Records heart electrical activity.' },
  { id:14, name:'Dengue NS1 Antigen',             category:'Blood Tests', price:599,  mrp:800,  discount:0,  emoji:'🦟', params:'3 parameters',   report:'4 hrs',     home:'true',  popular:false, desc:'Early detection of dengue fever.' },
  { id:15, name:'COVID-19 RT-PCR',                category:'Blood Tests', price:349,  mrp:500,  discount:0,  emoji:'🦠', params:'1 parameter',    report:'12-24 hrs', home:'true',  popular:false, desc:'Gold standard COVID-19 detection test.' },
  { id:16, name:'Ultrasound Abdomen',             category:'Imaging',     price:999,  mrp:1500, discount:5,  emoji:'🔊', params:'Full Scan',      report:'1 hr',      home:'false', popular:false, desc:'Imaging of abdominal organs.' },
];

let allTests     = [];
let selectedTest = null;

function getTests() {
  const admin = JSON.parse(localStorage.getItem('mediconnect_lab_tests') || '[]');
  if (admin.length) {
    return admin.map((t, i) => ({
      id      : t.id || (1000 + i),
      name    : t.name,
      category: t.category || 'Blood Tests',
      price   : parseFloat(t.price) || 0,
      mrp     : t.mrp || Math.round(parseFloat(t.price) * 1.3),
      discount: parseFloat(t.discount) || 0,
      emoji   : '🧬',
      photo   : t.photo || '',
      params  : t.params || '—',
      report  : t.report || '24 Hours',
      home    : (t.home === true || t.home === 'true') ? 'true' : 'false',
      popular : t.popular || false,
      desc    : t.desc || ''
    }));
  }
  return DEFAULT_TESTS;
}

function filterTests() {
  const q   = (document.getElementById('test-search')?.value   || '').toLowerCase();
  const cat = (document.getElementById('test-category')?.value || '');
  const filtered = allTests.filter(t =>
    (!q   || t.name.toLowerCase().includes(q) || (t.desc||'').toLowerCase().includes(q)) &&
    (!cat || t.category === cat)
  );
  renderTestsGrid(filtered);
}

function renderTestsGrid(tests) {
  const grid = document.getElementById('tests-grid');
  if (!grid) return;

  grid.innerHTML = tests.length ? tests.map(t => {
    const disc       = t.discount || 0;
    const finalPrice = disc ? Math.round(t.price * (1 - disc/100)) : t.price;

    return `
    <div class="col-6 col-md-4 col-lg-3">
      <div class="mc-card h-100 d-flex flex-column" style="transition:transform .2s;"
        onmouseover="this.style.transform='translateY(-3px)'"
        onmouseout="this.style.transform='translateY(0)'">
        <div class="d-flex justify-content-between mb-2">
          <span class="badge-blue">${t.category}</span>
          ${t.popular ? '<span class="badge-orange">🔥 Popular</span>' : ''}
        </div>
        <div class="text-center my-3" style="font-size:2.5rem;">
          ${t.photo ? `<img src="${t.photo}" style="width:56px;height:56px;border-radius:10px;object-fit:cover"/>` : t.emoji}
        </div>
        <h6 class="fw-800 mb-2">${t.name}</h6>
        <p class="text-muted small mb-2" style="font-size:.78rem;line-height:1.4">${t.desc||''}</p>
        <div class="d-flex gap-2 flex-wrap mb-2">
          ${t.params && t.params !== '—' ? `<span style="background:#f3f4f6;padding:3px 10px;border-radius:20px;font-size:.75rem;font-weight:700;"><i class="fas fa-list-ul me-1" style="color:var(--primary,#0056b3)"></i>${t.params}</span>` : ''}
          <span style="background:#f3f4f6;padding:3px 10px;border-radius:20px;font-size:.75rem;font-weight:700;"><i class="fas fa-clock me-1" style="color:var(--secondary,#17a2b8)"></i>${t.report||'24 hrs'}</span>
          ${t.home === 'true'
            ? '<span style="background:#d4edda;color:#155724;padding:3px 10px;border-radius:20px;font-size:.75rem;font-weight:700;">🏠 Home</span>'
            : '<span style="background:#f3f4f6;color:#666;padding:3px 10px;border-radius:20px;font-size:.75rem;font-weight:700;">🏥 Lab</span>'}
        </div>
        <div class="mt-auto">
          <div class="d-flex align-items-baseline gap-2 mb-3">
            <strong style="color:var(--primary,#0056b3);font-size:1.15rem;">₹${finalPrice}</strong>
            ${t.mrp && t.mrp > finalPrice ? `<span class="text-muted small" style="text-decoration:line-through;">₹${t.mrp}</span><span class="badge-green">${disc}% off</span>` : ''}
          </div>
          <button class="btn-secondary-mc w-100 justify-content-center" onclick="openTestModal(${t.id})" style="padding:10px;font-size:.88rem;">
            <i class="fas fa-calendar-check me-1"></i>Book Now
          </button>
        </div>
      </div>
    </div>`;
  }).join('')
  : '<div class="col-12 text-center py-5 text-muted"><i class="fas fa-search fa-2x mb-3 d-block"></i>No tests found. Try different keywords.</div>';
}

function openTestModal(id) {
  selectedTest = allTests.find(t => t.id === id);
  if (!selectedTest) return;

  const disc       = selectedTest.discount || 0;
  const finalPrice = disc ? Math.round(selectedTest.price * (1 - disc/100)) : selectedTest.price;
  selectedTest._finalPrice = finalPrice;

  const modal = document.getElementById('testBookingModal');
  if (!modal) return;

  document.getElementById('test-modal-info').innerHTML = `
    <div class="p-3 rounded-3" style="background:var(--bg-light,#f8faff);">
      <div class="d-flex align-items-center gap-3">
        <div style="font-size:2rem;">${selectedTest.photo ? `<img src="${selectedTest.photo}" style="width:48px;height:48px;border-radius:8px;object-fit:cover"/>` : selectedTest.emoji}</div>
        <div>
          <strong>${selectedTest.name}</strong><br/>
          <span class="badge-blue">${selectedTest.category}</span>
          <span class="ms-2 badge-green">₹${finalPrice}</span>
        </div>
      </div>
    </div>`;

  document.getElementById('test-modal-fee').textContent = finalPrice;

  const today  = new Date().toISOString().split('T')[0];
  const dateEl = document.getElementById('tb-date');
  if (dateEl) { dateEl.min = today; dateEl.value = today; }

  // Clear errors
  ['tb-name','tb-phone','tb-date'].forEach(id => {
    const err = document.getElementById('err-' + id);
    if (err) err.textContent = '';
    document.getElementById(id)?.classList.remove('is-invalid');
  });

  new bootstrap.Modal(modal).show();
}

function confirmTestBooking() {
  if (!isLoggedIn()) { localStorage.setItem("mc_return_url","tests.html"); if(confirm("Please login to book a test.\n\nGo to login page?")) window.location.href="login.html"; return; }
  const name  = document.getElementById('tb-name')?.value.trim();
  const phone = document.getElementById('tb-phone')?.value.trim().replace(/\D/g,'');
  const date  = document.getElementById('tb-date')?.value;
  const collectionEl = document.querySelector('input[name="collection"]:checked');
  let valid   = true;

  const showErr = (fieldId, msg) => {
    let err = document.getElementById('err-' + fieldId);
    if (!err) {
      err = document.createElement('div');
      err.id = 'err-' + fieldId;
      err.style.cssText = 'color:#dc2626;font-size:.8rem;margin-top:4px;';
      document.getElementById(fieldId)?.parentNode?.appendChild(err);
    }
    err.textContent = msg;
    document.getElementById(fieldId)?.classList.add('is-invalid');
    valid = false;
  };
  const clearErr = id => {
    const err = document.getElementById('err-' + id);
    if (err) err.textContent = '';
    document.getElementById(id)?.classList.remove('is-invalid');
  };

  clearErr('tb-name'); clearErr('tb-phone'); clearErr('tb-date');

  if (!name)                  { showErr('tb-name',  'Your name is required.'); }
  if (!phone||phone.length<10){ showErr('tb-phone', 'Enter a valid 10-digit phone number.'); }
  if (!date)                  { showErr('tb-date',  'Please select a date.'); }
  if (!valid) return;

  const collection = collectionEl?.value || 'Home Collection';
  const finalPrice = selectedTest._finalPrice || selectedTest.price;

  // Close modal → open Razorpay
  bootstrap.Modal.getInstance(document.getElementById('testBookingModal'))?.hide();

  openRazorpayCheckout({
    amount     : finalPrice,
    description: 'Lab Test – ' + selectedTest.name,
    name, phone,
    onSuccess: function(paymentId) {
      const now = new Date().toISOString();

      // ── Save for admin dashboard ──
      const testBookings = JSON.parse(localStorage.getItem('mediconnect_test_bookings') || '[]');
      testBookings.unshift({ name, phone, test:selectedTest.name, category:selectedTest.category, date, homeCollection:collection==='Home Collection', paymentId, amount:finalPrice, bookedAt:now });
      localStorage.setItem('mediconnect_test_bookings', JSON.stringify(testBookings));

      // ── Save receipt ──
      localStorage.setItem('mc_last_receipt', JSON.stringify({
        receiptNo      : 'MC' + Date.now().toString().slice(-8),
        txnId          : paymentId,
        customer       : name,
        phone,
        service        : 'Lab Test Booking',
        doctor         : selectedTest.name,
        specialization : selectedTest.category,
        date,
        slot           : collection,
        payment        : 'Razorpay',
        amount         : finalPrice,
        status         : 'Paid'
      }));

      // Personal history
      var receiptData = JSON.parse(localStorage.getItem('mc_last_receipt'));
      saveToUserHistory({ type:'test', label:selectedTest.name, sub:selectedTest.category, date:date, amount:finalPrice, txnId:paymentId, receiptData:receiptData });

      showSuccessToast('✅ Test booked! Redirecting to receipt…');
      setTimeout(() => { window.location.href = 'receipt.html'; }, 1500);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  allTests = getTests();
  const q  = new URLSearchParams(window.location.search).get('search') || '';
  if (q) { const el = document.getElementById('test-search'); if (el) el.value = q; }
  filterTests();
});