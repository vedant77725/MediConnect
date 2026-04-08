// ============================================================
//  MediConnect — doctors-db-patch.js
//  Add this ONE line to your doctors.js confirmDoctorBooking()
//  AFTER the localStorage save lines:
//
//     await syncBookingToDB({ ... });
//
//  OR just add this file as a script after doctors.js and it
//  will patch confirmDoctorBooking automatically.
// ============================================================

// Save booking to both localStorage AND Supabase
var _origConfirmDoctorBooking = typeof confirmDoctorBooking === 'function'
  ? confirmDoctorBooking : null;

// We patch the onSuccess callback of the Razorpay call
// by wrapping saveToUserHistory to also call Supabase

var _origSaveToUserHistory = typeof saveToUserHistory === 'function'
  ? saveToUserHistory : function(){};

function saveToUserHistory(entry) {
  // Call original
  _origSaveToUserHistory(entry);

  // Also sync to Supabase
  if (entry.type === 'doctor' && typeof syncBookingToDB !== 'undefined') {
    var user = getUser() || {};
    syncBookingToDB({
      userEmail:  user.email || user.phone,
      name:       entry.receiptData?.customer || user.name,
      phone:      entry.receiptData?.phone    || user.phone,
      doctor:     entry.label  ? entry.label.split(' (')[0] : '—',
      spec:       entry.label  ? (entry.label.match(/\(([^)]+)\)/)||['',''])[1] : '—',
      clinic:     entry.sub    || '',
      date:       entry.date,
      slot:       entry.receiptData?.slot || '',
      amount:     entry.amount,
      doctorFee:  entry.doctorFee,
      paymentId:  entry.txnId,
      note:       'Doctor fee ₹' + (entry.doctorFee||'') + ' payable at clinic'
    }).catch(function(e){ console.warn('Booking DB sync failed:', e); });
  }

  if (entry.type === 'medicine' && typeof syncOrderToDB !== 'undefined') {
    var user = getUser() || {};
    syncOrderToDB({
      userEmail:  user.email || user.phone,
      name:       entry.receiptData?.customer || user.name,
      phone:      entry.receiptData?.phone    || user.phone,
      items:      entry.items || [],
      total:      entry.amount,
      paymentId:  entry.txnId
    }).catch(function(e){ console.warn('Order DB sync failed:', e); });
  }

  if (entry.type === 'test' && typeof syncTestBookingToDB !== 'undefined') {
    var user = getUser() || {};
    syncTestBookingToDB({
      userEmail:      user.email || user.phone,
      name:           entry.receiptData?.customer || user.name,
      phone:          entry.receiptData?.phone    || user.phone,
      test:           entry.label,
      category:       entry.sub,
      date:           entry.date,
      homeCollection: entry.receiptData?.slot === 'Home Collection',
      amount:         entry.amount,
      paymentId:      entry.txnId
    }).catch(function(e){ console.warn('Test booking DB sync failed:', e); });
  }
}

console.log('✅ Booking DB sync patch loaded');