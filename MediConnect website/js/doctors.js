// ============================================
//  MediConnect — doctors.js
//  Full calendar, per-doctor fee/availability
// ============================================

var _renderedDoctors = [];
var _currentDoctor   = null;
var _selectedDate    = null;

var DEFAULT_DOCTORS = [
  { name:'Dr. Arjun Sharma',  spec:'Cardiologist',      city:'Silchar',   exp:'12', fee:'800',  rating:'4.9', available:'true',  clinic:'Apollo Heart Clinic',   photo:'', platformFee:'59', slots:'10:00 AM,11:30 AM,3:00 PM' },
  { name:'Dr. Priya Nath',    spec:'Dermatologist',     city:'Guwahati',  exp:'8',  fee:'600',  rating:'4.7', available:'true',  clinic:'Skin & Glow Centre',    photo:'', platformFee:'59', slots:'9:00 AM,12:00 PM,4:30 PM' },
  { name:'Dr. Sunita Das',    spec:'Gynecologist',      city:'Delhi',     exp:'10', fee:'900',  rating:'4.9', available:'true',  clinic:'Motherhood Hospital',   photo:'', platformFee:'59', slots:'11:00 AM,1:00 PM,5:00 PM' },
  { name:'Dr. Rahul Verma',   spec:'Neurologist',       city:'Mumbai',    exp:'15', fee:'1200', rating:'4.8', available:'false', clinic:'NeuroCare Institute',   photo:'', platformFee:'59', slots:'9:00 AM,12:30 PM,3:00 PM' },
  { name:'Dr. Amit Roy',      spec:'Orthopedic',        city:'Kolkata',   exp:'9',  fee:'700',  rating:'4.6', available:'true',  clinic:'BoneCare Ortho Centre', photo:'', platformFee:'59', slots:'9:30 AM,11:00 AM,3:30 PM' },
  { name:'Dr. Meena Gogoi',   spec:'Pediatrician',      city:'Guwahati',  exp:'6',  fee:'500',  rating:'4.5', available:'true',  clinic:'Happy Kids Clinic',     photo:'', platformFee:'59', slots:'10:00 AM,1:30 PM,4:00 PM' },
  { name:'Dr. Suresh Iyer',   spec:'General Physician', city:'Bangalore', exp:'20', fee:'400',  rating:'4.8', available:'true',  clinic:'City Care Clinic',      photo:'', platformFee:'59', slots:'8:00 AM,10:30 AM,2:00 PM' },
  { name:'Dr. Kavita Singh',  spec:'Psychiatrist',      city:'Delhi',     exp:'11', fee:'1000', rating:'4.7', available:'false', clinic:'MindWell Centre',       photo:'', platformFee:'59', slots:'10:00 AM,2:00 PM,4:30 PM' },
  { name:'Dr. Biswajit Paul', spec:'ENT Specialist',    city:'Silchar',   exp:'7',  fee:'550',  rating:'4.4', available:'true',  clinic:'Silchar ENT Hospital',  photo:'', platformFee:'59', slots:'9:00 AM,11:30 AM,3:00 PM' },
  { name:'Dr. Ananya Bose',   spec:'Ophthalmologist',   city:'Kolkata',   exp:'13', fee:'750',  rating:'4.6', available:'true',  clinic:'Vision Care Eye Clinic',photo:'', platformFee:'59', slots:'10:30 AM,1:00 PM,4:00 PM' },
  { name:'Dr. Rajesh Dutta',  spec:'Cardiologist',      city:'Guwahati',  exp:'18', fee:'1100', rating:'4.9', available:'true',  clinic:'Heart Care Hospital',   photo:'', platformFee:'59', slots:'9:00 AM,11:00 AM,3:30 PM' },
  { name:'Dr. Pooja Mehta',   spec:'Dentist',           city:'Mumbai',    exp:'5',  fee:'450',  rating:'4.5', available:'true',  clinic:'Smile Dental Studio',   photo:'', platformFee:'59', slots:'8:30 AM,11:00 AM,2:30 PM' },
];

var allDoctors = [];

// ── Get doctor availability for a specific date ────────
function getDoctorAvailability(doctorName) {
  var key = 'mc_doc_avail_' + doctorName.replace(/\s+/g,'_');
  return JSON.parse(localStorage.getItem(key) || '{}');
  // Format: { "2026-04-07": "available", "2026-04-08": "unavailable" }
  // Empty = use doctor's general available field
}

function isDayAvailable(doctorName, dateStr) {
  var avail = getDoctorAvailability(doctorName);
  if (avail[dateStr] === 'unavailable') return false;
  if (avail[dateStr] === 'available')   return true;
  // Default: check doctor's general availability
  var d = allDoctors.find(function(x){ return x.name === doctorName; });
  return d ? (d.available === 'true' || d.available === true) : true;
}

// ── Init ─────────────────────────────────────────────
function getDoctors() {
  var admin = JSON.parse(localStorage.getItem('mediconnect_doctors') || '[]');
  return admin.length > 0 ? admin : DEFAULT_DOCTORS;
}

function initDoctors() {
  allDoctors = getDoctors();
  renderSpecPills();
  readUrlParams();
  applyFilters();
}

function readUrlParams() {
  var params = new URLSearchParams(window.location.search);
  var search = params.get('search') || '';
  var city   = params.get('city')   || '';
  var spec   = params.get('spec')   || '';
  if (search) { var el = document.getElementById('filter-name'); if(el) el.value = search; }
  if (city)   { var el = document.getElementById('filter-city'); if(el) el.value = city; }
  if (spec)   { var el = document.getElementById('filter-spec'); if(el) el.value = spec; }
}

function renderSpecPills() {
  var container = document.getElementById('specialization-pills');
  if (!container) return;
  var specs = [];
  allDoctors.forEach(function(d){ if (d.spec && specs.indexOf(d.spec)===-1) specs.push(d.spec); });
  container.innerHTML = specs.map(function(s) {
    return '<button onclick="quickFilter(\''+s+'\')" style="padding:6px 14px;border-radius:20px;border:1.5px solid var(--border);background:white;cursor:pointer;font-size:.82rem;font-weight:600;color:var(--text-muted);transition:all .2s;" onmouseover="this.style.background=\'var(--primary)\';this.style.color=\'white\'" onmouseout="this.style.background=\'white\';this.style.color=\'var(--text-muted)\'">' + s + '</button>';
  }).join('');
}

function quickFilter(spec) {
  var el = document.getElementById('filter-spec');
  if (el) el.value = spec;
  applyFilters();
}

function applyFilters() {
  var name = ((document.getElementById('filter-name')?document.getElementById('filter-name').value:'')||'').toLowerCase().trim();
  var city = ((document.getElementById('filter-city')?document.getElementById('filter-city').value:'')||'').toLowerCase();
  var spec = ((document.getElementById('filter-spec')?document.getElementById('filter-spec').value:'')||'').toLowerCase();
  var sort = (document.getElementById('filter-sort')?document.getElementById('filter-sort').value:'')||'rating';

  var filtered = allDoctors.filter(function(d) {
    var matchName = !name || (d.name||'').toLowerCase().includes(name)||(d.spec||'').toLowerCase().includes(name)||(d.clinic||'').toLowerCase().includes(name);
    var matchCity = !city || (d.city||'').toLowerCase()===city;
    var matchSpec = !spec || (d.spec||'').toLowerCase()===spec;
    return matchName && matchCity && matchSpec;
  });

  if (sort==='rating')   filtered.sort(function(a,b){ return parseFloat(b.rating||0)-parseFloat(a.rating||0); });
  if (sort==='fee-low')  filtered.sort(function(a,b){ return parseFloat(a.fee||0)-parseFloat(b.fee||0); });
  if (sort==='fee-high') filtered.sort(function(a,b){ return parseFloat(b.fee||0)-parseFloat(a.fee||0); });

  renderDoctorsGrid(filtered);
}

function clearFilters() {
  ['filter-name','filter-city','filter-spec'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.value='';
  });
  applyFilters();
}

function renderDoctorsGrid(doctors) {
  _renderedDoctors = doctors;
  var grid    = document.getElementById('doctors-grid');
  var countEl = document.getElementById('result-count');
  var noRes   = document.getElementById('no-results');
  if (!grid) return;

  if (countEl) countEl.textContent = 'Showing '+doctors.length+' doctor'+(doctors.length!==1?'s':'');

  if (!doctors.length) {
    grid.innerHTML = '';
    if (noRes) noRes.classList.remove('d-none');
    return;
  }
  if (noRes) noRes.classList.add('d-none');

  var colors = ['#0057b8','#17a2b8','#28a745','#dc3545','#6f42c1','#fd7e14'];
  grid.innerHTML = doctors.map(function(d,i){
    var init  = (d.name||'Dr').split(' ').map(function(w){return w[0];}).join('').slice(0,2).toUpperCase();
    var stars = '★'.repeat(Math.round(parseFloat(d.rating||4)))+'☆'.repeat(5-Math.round(parseFloat(d.rating||4)));
    var avail = d.available==='true'||d.available===true;
    var bg    = colors[i%colors.length];
    var pFee  = d.platformFee || localStorage.getItem('mc_platform_fee') || '59';

    return '<div class="col-md-6 col-lg-4">'+
      '<div class="mc-card doctor-card h-100" style="transition:transform .2s;" onmouseover="this.style.transform=\'translateY(-4px)\'" onmouseout="this.style.transform=\'translateY(0)\'">'+
        '<div class="d-flex align-items-center gap-3 mb-2">'+
          '<div style="width:56px;height:56px;border-radius:50%;background:'+bg+';display:flex;align-items:center;justify-content:center;font-size:1.1rem;font-weight:800;color:white;flex-shrink:0;overflow:hidden;">'+
            (d.photo?'<img src="'+d.photo+'" style="width:100%;height:100%;object-fit:cover;border-radius:50%"/>':init)+
          '</div>'+
          '<div>'+
            '<h6 class="fw-800 mb-0">'+d.name+'</h6>'+
            '<span style="background:var(--primary-light);color:var(--primary);padding:2px 10px;border-radius:20px;font-size:.75rem;font-weight:700;">'+d.spec+'</span>'+
          '</div>'+
        '</div>'+
        '<div class="text-muted small mb-2" style="font-size:.8rem;"><i class="fas fa-hospital me-1" style="color:var(--primary)"></i>'+(d.clinic||'—')+'</div>'+
        '<div class="d-flex gap-3 mb-2 flex-wrap">'+
          '<span class="text-muted small"><i class="fas fa-map-marker-alt me-1" style="color:var(--primary)"></i>'+(d.city||'—')+'</span>'+
          '<span class="text-muted small"><i class="fas fa-briefcase me-1" style="color:var(--primary)"></i>'+(d.exp||'—')+' yrs</span>'+
        '</div>'+
        '<div class="d-flex justify-content-between align-items-center mb-2">'+
          '<div><span style="color:#f59e0b;">'+stars+'</span> <span class="fw-700">'+d.rating+'</span></div>'+
          '<div class="text-end">'+
            '<div style="font-size:.72rem;color:var(--text-muted);">Doctor Fee: ₹'+d.fee+' at clinic</div>'+
            '<div style="font-weight:800;color:var(--primary);">Platform Fee: ₹'+pFee+'</div>'+
          '</div>'+
        '</div>'+
        '<div class="d-flex justify-content-between align-items-center">'+
          '<span style="color:'+(avail?'#28a745':'#dc3545')+';font-size:.82rem;font-weight:700;">'+
            '<i class="fas fa-circle" style="font-size:.5rem;vertical-align:middle;"></i> '+(avail?'Available Today':'Not Available')+
          '</span>'+
          '<button class="btn-primary-mc" style="padding:8px 16px;font-size:.85rem;" onclick="handleBookNow('+i+')">'+
            '<i class="fas fa-calendar-plus me-1"></i>Book Now'+
          '</button>'+
        '</div>'+
      '</div>'+
    '</div>';
  }).join('');
}

// ── Auth guard ────────────────────────────────────────
function handleBookNow(idx) {
  var d = _renderedDoctors[idx];
  if (!d) { alert('Doctor not found. Please refresh.'); return; }
  if (!isLoggedIn()) {
    localStorage.setItem('mc_return_url','doctors.html');
    if (confirm('Please login to book an appointment.\n\nGo to login page?')) window.location.href='login.html';
    return;
  }
  openBookingModalForDoctor(d);
}

// ── CALENDAR BOOKING MODAL ────────────────────────────
var _calYear  = 0;
var _calMonth = 0;

function openBookingModalForDoctor(d) {
  _currentDoctor = d;
  _selectedDate  = null;
  var today = new Date();
  _calYear  = today.getFullYear();
  _calMonth = today.getMonth();

  var user = getUser() || {};
  var platformFee = d.platformFee || localStorage.getItem('mc_platform_fee') || '59';
  var platformNote = localStorage.getItem('mc_platform_note') || 'Doctor fees have to be paid at the clinic.';

  // Get custom note for this doctor if set
  var docKey = 'mc_doc_note_' + d.name.replace(/\s+/g,'_');
  var docNote = localStorage.getItem(docKey) || platformNote;

  var old = document.getElementById('bookingModalWrap');
  if (old) old.remove();

  var wrap = document.createElement('div');
  wrap.id = 'bookingModalWrap';
  wrap.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;';

  wrap.innerHTML =
    '<div style="background:white;border-radius:20px;width:100%;max-width:560px;max-height:92vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.3);">'+
      // Header
      '<div style="background:linear-gradient(135deg,var(--primary),#003d82);color:white;padding:20px 24px;border-radius:20px 20px 0 0;display:flex;justify-content:space-between;align-items:center;">'+
        '<div>'+
          '<h5 style="margin:0;font-weight:800;font-size:1.05rem;"><i class="fas fa-calendar-check me-2"></i>Book Appointment</h5>'+
          '<div style="font-size:.82rem;opacity:.85;margin-top:3px;">'+d.name+' · '+d.spec+'</div>'+
        '</div>'+
        '<button onclick="document.getElementById(\'bookingModalWrap\').remove()" style="background:rgba(255,255,255,.2);border:none;color:white;width:32px;height:32px;border-radius:50%;font-size:1.1rem;cursor:pointer;display:flex;align-items:center;justify-content:center;">✕</button>'+
      '</div>'+
      '<div style="padding:20px 24px;">'+
        // Doctor info card
        '<div style="background:var(--bg-light);border-radius:12px;padding:14px;margin-bottom:18px;display:flex;align-items:center;gap:14px;">'+
          '<div style="width:44px;height:44px;border-radius:50%;background:var(--primary);display:flex;align-items:center;justify-content:center;color:white;font-weight:800;font-size:.95rem;flex-shrink:0;">'+
            d.name.split(' ').map(function(w){return w[0];}).join('').slice(0,2).toUpperCase()+
          '</div>'+
          '<div>'+
            '<strong style="display:block;">'+d.name+'</strong>'+
            '<span style="font-size:.82rem;color:var(--text-muted);"><i class="fas fa-hospital me-1"></i>'+(d.clinic||'—')+' · '+d.city+'</span>'+
          '</div>'+
        '</div>'+
        // Patient details
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;">'+
          '<div>'+
            '<label style="font-weight:700;font-size:.82rem;display:block;margin-bottom:4px;">Your Name *</label>'+
            '<input class="form-control-mc" id="bk-name" value="'+(user.name||'')+'" placeholder="Full name"/>'+
            '<div id="err-bk-name" style="color:#dc2626;font-size:.78rem;margin-top:3px;display:none;">Name required.</div>'+
          '</div>'+
          '<div>'+
            '<label style="font-weight:700;font-size:.82rem;display:block;margin-bottom:4px;">Phone *</label>'+
            '<input class="form-control-mc" id="bk-phone" value="'+(user.phone||'')+'" placeholder="+91 XXXXX XXXXX" type="tel"/>'+
            '<div id="err-bk-phone" style="color:#dc2626;font-size:.78rem;margin-top:3px;display:none;">Valid phone required.</div>'+
          '</div>'+
        '</div>'+
        // Step 1: Calendar
        '<div style="font-weight:800;font-size:.88rem;color:var(--primary);margin-bottom:10px;">① Select Date</div>'+
        '<div id="bk-calendar" style="background:#f8faff;border-radius:12px;padding:14px;margin-bottom:4px;"></div>'+
        '<div style="display:flex;gap:16px;margin-bottom:16px;margin-top:8px;font-size:.78rem;">'+
          '<span style="display:flex;align-items:center;gap:5px;"><span style="width:12px;height:12px;border-radius:50%;background:#22c55e;display:inline-block;"></span>Available</span>'+
          '<span style="display:flex;align-items:center;gap:5px;"><span style="width:12px;height:12px;border-radius:50%;background:#ef4444;display:inline-block;"></span>Not Available</span>'+
          '<span style="display:flex;align-items:center;gap:5px;"><span style="width:12px;height:12px;border-radius:50%;background:var(--primary);display:inline-block;"></span>Selected</span>'+
        '</div>'+
        '<div id="err-bk-date" style="color:#dc2626;font-size:.78rem;margin-bottom:10px;display:none;">Please select a date.</div>'+
        // Step 2: Time slots
        '<div style="font-weight:800;font-size:.88rem;color:var(--primary);margin-bottom:10px;">② Select Time Slot</div>'+
        '<div id="bk-slots" class="d-flex gap-2 flex-wrap mb-1"></div>'+
        '<div id="err-bk-slot" style="color:#dc2626;font-size:.78rem;margin-bottom:14px;display:none;">Please select a time slot.</div>'+
        // Fee breakdown (NO strikethrough, just clear info)
        '<div style="background:#f0f5ff;border-radius:12px;padding:14px;margin-bottom:12px;">'+
          '<div style="font-weight:800;font-size:.88rem;color:var(--text-dark);margin-bottom:10px;">💳 Payment Summary</div>'+
          '<div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:.85rem;">'+
            '<span style="color:var(--text-muted);">Platform Booking Fee (pay now)</span>'+
            '<strong style="color:var(--primary);">₹'+platformFee+'</strong>'+
          '</div>'+
          '<div style="display:flex;justify-content:space-between;font-size:.85rem;padding-top:8px;border-top:1px dashed var(--border);">'+
            '<span style="color:var(--text-muted);">Doctor Consultation Fee</span>'+
            '<span style="font-weight:700;color:#6b7280;">₹'+d.fee+' (pay at clinic)</span>'+
          '</div>'+
        '</div>'+
        // Note box
        '<div style="background:#fff8e6;border-left:4px solid #f59e0b;border-radius:0 10px 10px 0;padding:12px 14px;margin-bottom:6px;">'+
          '<strong style="color:#92400e;font-size:.82rem;">📌 Important</strong><br/>'+
          '<span style="color:#78350f;font-size:.82rem;">'+docNote+'</span>'+
        '</div>'+
      '</div>'+
      // Footer
      '<div style="padding:16px 24px;border-top:1px solid var(--border);display:flex;gap:10px;justify-content:flex-end;background:#fafbff;border-radius:0 0 20px 20px;">'+
        '<button onclick="document.getElementById(\'bookingModalWrap\').remove()" class="btn-outline-mc">Cancel</button>'+
        '<button onclick="confirmDoctorBooking()" class="btn-primary-mc">'+
          '<i class="fas fa-lock me-1"></i>Pay ₹'+platformFee+' & Confirm'+
        '</button>'+
      '</div>'+
    '</div>';

  document.body.appendChild(wrap);
  renderCalendar(_calYear, _calMonth);

  // Render initial slots (none until date selected)
  document.getElementById('bk-slots').innerHTML =
    '<div style="color:var(--text-muted);font-size:.85rem;font-style:italic;">← Select a date first to see available slots</div>';
}

// ── Calendar renderer ──────────────────────────────────
function renderCalendar(year, month) {
  var cal = document.getElementById('bk-calendar');
  if (!cal || !_currentDoctor) return;

  var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var today  = new Date();
  today.setHours(0,0,0,0);

  var firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  var daysInMonth = new Date(year, month+1, 0).getDate();

  var html =
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">'+
      '<button onclick="changeCalMonth(-1)" style="background:var(--primary-light);border:none;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:1rem;color:var(--primary);">‹</button>'+
      '<strong style="font-size:.95rem;">'+months[month]+' '+year+'</strong>'+
      '<button onclick="changeCalMonth(1)" style="background:var(--primary-light);border:none;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:1rem;color:var(--primary);">›</button>'+
    '</div>'+
    '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;">'+
    ['Su','Mo','Tu','We','Th','Fr','Sa'].map(function(d){ return '<div style="font-size:.72rem;font-weight:700;color:var(--text-muted);padding:4px;">'+d+'</div>'; }).join('');

  // Empty cells before first day
  for (var i=0; i<firstDay; i++) {
    html += '<div></div>';
  }

  for (var day=1; day<=daysInMonth; day++) {
    var dateObj  = new Date(year, month, day);
    dateObj.setHours(0,0,0,0);
    var dateStr  = year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0');
    var isPast   = dateObj < today;
    var isToday  = dateObj.getTime()===today.getTime();
    var isSelected = dateStr === _selectedDate;
    var isAvail  = !isPast && isDayAvailable(_currentDoctor.name, dateStr);

    var bg, color, cursor, border;
    if (isSelected) {
      bg='var(--primary)'; color='white'; cursor='pointer'; border='2px solid var(--primary)';
    } else if (isPast) {
      bg='#f3f4f6'; color='#d1d5db'; cursor='not-allowed'; border='none';
    } else if (isAvail) {
      bg='#dcfce7'; color='#15803d'; cursor='pointer'; border='1.5px solid #86efac';
    } else {
      bg='#fee2e2'; color='#dc2626'; cursor='not-allowed'; border='1.5px solid #fca5a5';
    }

    var todayBorder = isToday && !isSelected ? 'box-shadow:0 0 0 2px var(--primary);' : '';
    var clickFn = (isAvail||isSelected) && !isPast ? 'onclick="selectCalDate(\''+dateStr+'\')"' : '';

    html += '<div '+clickFn+' style="padding:6px 2px;border-radius:8px;background:'+bg+';color:'+color+';cursor:'+cursor+';border:'+border+';font-size:.82rem;font-weight:700;'+todayBorder+'">'+day+'</div>';
  }

  html += '</div>';
  cal.innerHTML = html;
}

function changeCalMonth(delta) {
  _calMonth += delta;
  if (_calMonth > 11) { _calMonth=0; _calYear++; }
  if (_calMonth < 0)  { _calMonth=11; _calYear--; }
  renderCalendar(_calYear, _calMonth);
}

function selectCalDate(dateStr) {
  _selectedDate = dateStr;
  renderCalendar(_calYear, _calMonth);

  // Check if date is available
  if (!isDayAvailable(_currentDoctor.name, dateStr)) {
    document.getElementById('bk-slots').innerHTML = '<div style="color:#dc2626;font-size:.85rem;">❌ This date is not available. Please choose a green date.</div>';
    return;
  }

  // Show slots for selected date
  var slots = _currentDoctor.slots
    ? (typeof _currentDoctor.slots==='string' ? _currentDoctor.slots.split(',') : _currentDoctor.slots)
    : ['10:00 AM','1:00 PM','4:00 PM'];

  document.getElementById('bk-slots').innerHTML = slots.map(function(t){
    return '<button type="button" onclick="selectSlot(this,\''+t.trim()+'\')" style="padding:8px 14px;border-radius:20px;border:1.5px solid var(--border);background:white;cursor:pointer;font-weight:600;font-size:.82rem;transition:all .2s;">'+t.trim()+'</button>';
  }).join('');

  document.getElementById('err-bk-date').style.display='none';
}

function selectSlot(btn, slot) {
  document.querySelectorAll('#bk-slots button').forEach(function(b){
    b.style.background='white'; b.style.color='var(--text-dark)'; b.style.borderColor='var(--border)';
    delete b.dataset.selected;
  });
  btn.style.background='var(--primary)'; btn.style.color='white'; btn.style.borderColor='var(--primary)';
  btn.dataset.selected = slot;
  document.getElementById('err-bk-slot').style.display='none';
}

// ── Confirm booking ──────────────────────────────────
function confirmDoctorBooking() {
  var name     = document.getElementById('bk-name')  ? document.getElementById('bk-name').value.trim()  : '';
  var phone    = document.getElementById('bk-phone') ? document.getElementById('bk-phone').value.trim().replace(/\D/g,'') : '';
  var slotBtn  = document.querySelector('#bk-slots button[data-selected]');
  var valid    = true;

  document.getElementById('err-bk-name').style.display  = 'none';
  document.getElementById('err-bk-phone').style.display = 'none';
  document.getElementById('err-bk-date').style.display  = 'none';
  document.getElementById('err-bk-slot').style.display  = 'none';

  if (!name)               { document.getElementById('err-bk-name').style.display='block';  valid=false; }
  if (!phone||phone.length<10){ document.getElementById('err-bk-phone').style.display='block'; valid=false; }
  if (!_selectedDate)      { document.getElementById('err-bk-date').style.display='block';  valid=false; }
  if (!slotBtn)            { document.getElementById('err-bk-slot').style.display='block';  valid=false; }
  if (!valid) return;

  var d    = _currentDoctor;
  var slot = slotBtn.dataset.selected;
  var pFee = parseInt(d.platformFee || localStorage.getItem('mc_platform_fee') || '59');

  document.getElementById('bookingModalWrap').remove();

  openRazorpayCheckout({
    amount:      pFee,
    description: 'MediConnect Booking – '+d.name+' ('+d.spec+')',
    name: name, phone: phone,
    onSuccess: function(paymentId) {
      var receipt = {
        receiptNo:      'MC'+Date.now().toString().slice(-8),
        txnId:          paymentId,
        customer:       name,
        phone:          phone,
        service:        'Doctor Appointment – '+d.name,
        doctor:         d.name+' ('+d.spec+')',
        clinic:         d.clinic||'—',
        specialization: 'Platform Fee ₹'+pFee+' paid | Doctor Fee ₹'+d.fee+' payable at clinic',
        date:           _selectedDate,
        slot:           slot,
        payment:        'Razorpay',
        amount:         pFee,
        doctorFee:      parseFloat(d.fee)||0,
        status:         'Paid'
      };
      localStorage.setItem('mc_last_receipt', JSON.stringify(receipt));

      var bk = JSON.parse(localStorage.getItem('mediconnect_bookings')||'[]');
      bk.unshift({ name:name, phone:phone, doctor:d.name, clinic:d.clinic||'', spec:d.spec, date:_selectedDate, slot:slot, paymentId:paymentId, amount:pFee, doctorFee:parseFloat(d.fee)||0, note:'Doctor fee ₹'+d.fee+' payable at clinic', bookedAt:new Date().toISOString() });
      localStorage.setItem('mediconnect_bookings', JSON.stringify(bk));

      saveToUserHistory({ type:'doctor', label:d.name+' ('+d.spec+')', sub:d.clinic||'', date:_selectedDate, amount:pFee, doctorFee:parseFloat(d.fee)||0, txnId:paymentId, receiptData:receipt });

      showToast('Booking confirmed! Opening receipt…');
      setTimeout(function(){ window.location.href='receipt.html'; }, 1500);
    }
  });
}

// ── Real-time filter ──────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  initDoctors();
  ['filter-name','filter-city','filter-spec','filter-sort'].forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(el.tagName==='SELECT'?'change':'input', applyFilters);
  });
});