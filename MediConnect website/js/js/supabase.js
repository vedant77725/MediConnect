// ============================================================
//  MediConnect — supabase.js
//  Put this file in your js/ folder
//  Add to EVERY HTML page: <script src="js/supabase.js"></script>
//  Load it BEFORE auth.js and main.js
// ============================================================

// ── YOUR SUPABASE CREDENTIALS ────────────────────────────────
// Get these from: supabase.com → Your Project → Settings → API
var SUPABASE_URL = 'https://pgtsrioztpaznzmwealx.supabase.co';   // ← paste here
var SUPABASE_KEY = 'sb_publishable_S-8JSNE6S90TacQcEkoyEw_8jQJOZfi';                   // ← paste here
// ─────────────────────────────────────────────────────────────

// Initialize Supabase client
var _sb = null;

function getDB() {
  if (_sb) return _sb;
  if (typeof supabase !== 'undefined' && supabase.createClient) {
    _sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    return _sb;
  }
  console.warn('Supabase not loaded yet');
  return null;
}

// ── USERS ────────────────────────────────────────────────────

async function dbSaveUser(user) {
  var db = getDB(); if (!db) return null;
  // Check if user exists first
  var { data: existing } = await db
    .from('mc_users')
    .select('id')
    .or('email.eq.' + (user.email||''), 'phone.eq.' + (user.phone||''))
    .limit(1);

  if (existing && existing.length > 0) {
    // Update existing user
    var { data, error } = await db
      .from('mc_users')
      .update({
        name:      user.name,
        photo:     user.photo || null,
        blood:     user.blood || null,
        dob:       user.dob   || null,
        city:      user.city  || null,
        google_id: user.googleId || null
      })
      .eq('id', existing[0].id)
      .select()
      .single();
    if (error) { console.error('dbSaveUser update:', error); return null; }
    return data;
  } else {
    // Insert new user
    var { data, error } = await db
      .from('mc_users')
      .insert({
        name:      user.name,
        email:     user.email     || null,
        phone:     user.phone     || null,
        password:  user.password  || null,
        google_id: user.googleId  || null,
        photo:     user.photo     || null,
        role:      user.role      || 'patient'
      })
      .select()
      .single();
    if (error) { console.error('dbSaveUser insert:', error); return null; }
    return data;
  }
}

async function dbFindUser(emailOrPhone) {
  var db = getDB(); if (!db) return null;
  var { data, error } = await db
    .from('mc_users')
    .select('*')
    .or('email.eq.' + emailOrPhone + ',phone.eq.' + emailOrPhone)
    .limit(1);
  if (error) { console.error('dbFindUser:', error); return null; }
  return data && data[0] ? data[0] : null;
}

async function dbGetAllUsers() {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_users')
    .select('*')
    .order('joined_at', { ascending: false });
  if (error) { console.error('dbGetAllUsers:', error); return []; }
  return data || [];
}

// ── BOOKINGS ─────────────────────────────────────────────────

async function dbSaveBooking(booking) {
  var db = getDB(); if (!db) return null;
  var user = getUser ? getUser() : null;
  var { data, error } = await db
    .from('mc_bookings')
    .insert({
      user_id:      user ? user.db_id || null : null,
      user_email:   booking.userEmail  || (user ? user.email : null),
      user_name:    booking.name,
      user_phone:   booking.phone,
      doctor_name:  booking.doctor,
      doctor_spec:  booking.spec,
      clinic:       booking.clinic,
      date:         booking.date,
      slot:         booking.slot,
      platform_fee: booking.amount      || 59,
      doctor_fee:   booking.doctorFee   || null,
      payment_id:   booking.paymentId,
      note:         booking.note        || null,
      status:       'confirmed'
    })
    .select()
    .single();
  if (error) { console.error('dbSaveBooking:', error); return null; }
  return data;
}

async function dbGetUserBookings(userEmail) {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_bookings')
    .select('*')
    .eq('user_email', userEmail)
    .order('booked_at', { ascending: false });
  if (error) { console.error('dbGetUserBookings:', error); return []; }
  return data || [];
}

async function dbGetAllBookings() {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_bookings')
    .select('*')
    .order('booked_at', { ascending: false });
  if (error) { console.error('dbGetAllBookings:', error); return []; }
  return data || [];
}

// ── ORDERS ───────────────────────────────────────────────────

async function dbSaveOrder(order) {
  var db = getDB(); if (!db) return null;
  var user = getUser ? getUser() : null;
  var { data, error } = await db
    .from('mc_orders')
    .insert({
      user_id:    user ? user.db_id || null : null,
      user_email: order.userEmail || (user ? user.email : null),
      user_name:  order.name,
      user_phone: order.phone,
      items:      order.items,
      total:      order.total,
      payment_id: order.paymentId,
      status:     'placed'
    })
    .select()
    .single();
  if (error) { console.error('dbSaveOrder:', error); return null; }
  return data;
}

async function dbGetUserOrders(userEmail) {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_orders')
    .select('*')
    .eq('user_email', userEmail)
    .order('ordered_at', { ascending: false });
  if (error) { console.error('dbGetUserOrders:', error); return []; }
  return data || [];
}

async function dbGetAllOrders() {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_orders')
    .select('*')
    .order('ordered_at', { ascending: false });
  if (error) { console.error('dbGetAllOrders:', error); return []; }
  return data || [];
}

// ── TEST BOOKINGS ─────────────────────────────────────────────

async function dbSaveTestBooking(test) {
  var db = getDB(); if (!db) return null;
  var user = getUser ? getUser() : null;
  var { data, error } = await db
    .from('mc_test_bookings')
    .insert({
      user_id:         user ? user.db_id || null : null,
      user_email:      test.userEmail || (user ? user.email : null),
      user_name:       test.name,
      user_phone:      test.phone,
      test_name:       test.test,
      category:        test.category,
      date:            test.date,
      home_collection: test.homeCollection,
      amount:          test.amount,
      payment_id:      test.paymentId,
      status:          'booked'
    })
    .select()
    .single();
  if (error) { console.error('dbSaveTestBooking:', error); return null; }
  return data;
}

async function dbGetUserTestBookings(userEmail) {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_test_bookings')
    .select('*')
    .eq('user_email', userEmail)
    .order('booked_at', { ascending: false });
  if (error) { console.error('dbGetUserTestBookings:', error); return []; }
  return data || [];
}

async function dbGetAllTestBookings() {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_test_bookings')
    .select('*')
    .order('booked_at', { ascending: false });
  if (error) { console.error('dbGetAllTestBookings:', error); return []; }
  return data || [];
}

// ── DOCTORS (admin) ───────────────────────────────────────────

async function dbGetDoctors() {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_doctors')
    .select('*')
    .order('added_at', { ascending: false });
  if (error) { console.error('dbGetDoctors:', error); return []; }
  return data || [];
}

async function dbSaveDoctor(doctor) {
  var db = getDB(); if (!db) return null;
  var { data, error } = await db
    .from('mc_doctors')
    .insert(doctor)
    .select()
    .single();
  if (error) { console.error('dbSaveDoctor:', error); return null; }
  return data;
}

async function dbUpdateDoctor(id, updates) {
  var db = getDB(); if (!db) return null;
  var { data, error } = await db
    .from('mc_doctors')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) { console.error('dbUpdateDoctor:', error); return null; }
  return data;
}

async function dbDeleteDoctor(id) {
  var db = getDB(); if (!db) return;
  await db.from('mc_doctors').delete().eq('id', id);
}

// ── MEDICINES (admin) ─────────────────────────────────────────

async function dbGetMedicines() {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_medicines')
    .select('*')
    .order('added_at', { ascending: false });
  if (error) { console.error('dbGetMedicines:', error); return []; }
  return data || [];
}

async function dbSaveMedicine(med) {
  var db = getDB(); if (!db) return null;
  var { data, error } = await db.from('mc_medicines').insert(med).select().single();
  if (error) { console.error('dbSaveMedicine:', error); return null; }
  return data;
}

async function dbUpdateMedicine(id, updates) {
  var db = getDB(); if (!db) return null;
  var { data, error } = await db.from('mc_medicines').update(updates).eq('id', id).select().single();
  if (error) { console.error('dbUpdateMedicine:', error); return null; }
  return data;
}

async function dbDeleteMedicine(id) {
  var db = getDB(); if (!db) return;
  await db.from('mc_medicines').delete().eq('id', id);
}

// ── LAB TESTS (admin) ─────────────────────────────────────────

async function dbGetLabTests() {
  var db = getDB(); if (!db) return [];
  var { data, error } = await db
    .from('mc_lab_tests')
    .select('*')
    .order('added_at', { ascending: false });
  if (error) { console.error('dbGetLabTests:', error); return []; }
  return data || [];
}

async function dbSaveLabTest(test) {
  var db = getDB(); if (!db) return null;
  var { data, error } = await db.from('mc_lab_tests').insert(test).select().single();
  if (error) { console.error('dbSaveLabTest:', error); return null; }
  return data;
}

async function dbUpdateLabTest(id, updates) {
  var db = getDB(); if (!db) return null;
  var { data, error } = await db.from('mc_lab_tests').update(updates).eq('id', id).select().single();
  if (error) { console.error('dbUpdateLabTest:', error); return null; }
  return data;
}

async function dbDeleteLabTest(id) {
  var db = getDB(); if (!db) return;
  await db.from('mc_lab_tests').delete().eq('id', id);
}

// ── SETTINGS ──────────────────────────────────────────────────

async function dbGetSetting(key) {
  var db = getDB(); if (!db) return null;
  var { data } = await db.from('mc_settings').select('value').eq('key', key).single();
  return data ? data.value : null;
}

async function dbSetSetting(key, value) {
  var db = getDB(); if (!db) return;
  await db.from('mc_settings').upsert({ key, value });
}

async function dbGetAllSettings() {
  var db = getDB(); if (!db) return {};
  var { data } = await db.from('mc_settings').select('*');
  if (!data) return {};
  var out = {};
  data.forEach(function(r){ out[r.key] = r.value; });
  return out;
}

// ── COMBINED: Get full user history from DB ───────────────────

async function dbGetUserHistory(userEmail) {
  if (!userEmail) return [];
  var [bookings, orders, tests] = await Promise.all([
    dbGetUserBookings(userEmail),
    dbGetUserOrders(userEmail),
    dbGetUserTestBookings(userEmail)
  ]);

  var history = [];

  bookings.forEach(function(b) {
    history.push({
      type:       'doctor',
      label:      b.doctor_name + ' (' + b.doctor_spec + ')',
      sub:        b.clinic || '',
      date:       b.date,
      amount:     b.platform_fee,
      doctorFee:  b.doctor_fee,
      txnId:      b.payment_id,
      savedAt:    b.booked_at,
      receiptData: {
        receiptNo:      'MC' + b.id.slice(-8).toUpperCase(),
        txnId:          b.payment_id,
        customer:       b.user_name,
        phone:          b.user_phone,
        service:        'Doctor Appointment',
        doctor:         b.doctor_name,
        specialization: b.doctor_spec,
        clinic:         b.clinic,
        date:           b.date,
        slot:           b.slot,
        payment:        'Razorpay',
        amount:         b.platform_fee,
        status:         b.status
      }
    });
  });

  orders.forEach(function(o) {
    var itemList = Array.isArray(o.items)
      ? o.items.map(function(i){ return i.name + ' ×' + i.qty; }).join(', ')
      : '—';
    history.push({
      type:    'medicine',
      label:   'Medicine Order',
      sub:     itemList,
      date:    o.ordered_at ? o.ordered_at.split('T')[0] : '',
      amount:  o.total,
      txnId:   o.payment_id,
      savedAt: o.ordered_at,
      receiptData: {
        receiptNo: 'MC' + o.id.slice(-8).toUpperCase(),
        txnId:     o.payment_id,
        customer:  o.user_name,
        phone:     o.user_phone,
        service:   'Medicine Order',
        doctor:    itemList,
        date:      o.ordered_at ? o.ordered_at.split('T')[0] : '',
        slot:      'Home Delivery',
        payment:   'Razorpay',
        amount:    o.total,
        status:    o.status
      }
    });
  });

  tests.forEach(function(t) {
    history.push({
      type:    'test',
      label:   t.test_name,
      sub:     t.category,
      date:    t.date,
      amount:  t.amount,
      txnId:   t.payment_id,
      savedAt: t.booked_at,
      receiptData: {
        receiptNo:      'MC' + t.id.slice(-8).toUpperCase(),
        txnId:          t.payment_id,
        customer:       t.user_name,
        phone:          t.user_phone,
        service:        'Lab Test Booking',
        doctor:         t.test_name,
        specialization: t.category,
        date:           t.date,
        slot:           t.home_collection ? 'Home Collection' : 'Visit Lab',
        payment:        'Razorpay',
        amount:         t.amount,
        status:         t.status
      }
    });
  });

  // Sort newest first
  history.sort(function(a,b){ return new Date(b.savedAt||0) - new Date(a.savedAt||0); });
  return history;
}

console.log('✅ MediConnect Supabase DB ready');