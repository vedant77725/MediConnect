// ══════════════════════════════════════════════════════════
//  MediConnect — receipt.js
//  Reads mc_last_receipt from localStorage and fills receipt
// ══════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', function() {
  const data = JSON.parse(localStorage.getItem('mc_last_receipt') || 'null');

  if (!data) {
    document.getElementById('receipt-content').innerHTML = `
      <div class="text-center py-5">
        <i class="fas fa-receipt fa-3x mb-3" style="color:var(--border,#dde);"></i>
        <h5>No Receipt Found</h5>
        <p class="text-muted">Complete a booking or order to generate a receipt.</p>
        <a href="index.html" class="btn-primary-mc mt-3">Go to Home</a>
      </div>`;
    return;
  }

  // ── Fill receipt fields ──────────────────────────────────
  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '—';
  };

  set('r-receiptNo', data.receiptNo || ('MC' + Date.now().toString().slice(-8)));
  set('r-date',      formatDateTime(data.date || new Date().toISOString()));
  set('r-customer',  data.customer || data.name || '—');
  set('r-phone',     data.phone || '—');
  set('r-service',   data.service || 'MediConnect Service');
  set('r-doctor',    data.doctor || '—');
  set('r-spec',      data.specialization || data.category || '—');
  set('r-apptdate',  data.date ? formatDate(data.date) : '—');
  set('r-slot',      data.slot || '—');
  set('r-payment',   data.payment || 'Razorpay');
  set('r-txnId',     data.txnId || '—');
  set('r-status',    data.status || 'Paid');

  // GST calculation (18% inclusive)
  const amount = parseFloat(data.amount) || 0;
  const gst    = Math.round(amount * 18 / 118);
  const base   = amount - gst;
  set('r-gst',    '₹' + gst + ' (included in total)');
  set('r-amount', '₹' + amount);

  // Colour the status badge
  const badge = document.getElementById('r-status-badge');
  if (badge) {
    if ((data.status||'').toLowerCase() === 'paid') {
      badge.style.background = 'var(--secondary-light,#e8f8f5)';
      badge.style.color      = '#155724';
      badge.innerHTML        = '<i class="fas fa-check-circle me-2"></i>Payment Successful';
    } else {
      badge.style.background = '#fff3cd';
      badge.style.color      = '#856404';
      badge.innerHTML        = '<i class="fas fa-clock me-2"></i>Payment Pending';
    }
  }
});

// ── Helpers ──────────────────────────────────────────────
function formatDate(d) {
  try {
    return new Date(d).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' });
  } catch { return d; }
}

function formatDateTime(d) {
  try {
    return new Date(d).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
  } catch { return d; }
}

// ── Download as PDF (print-to-PDF trick) ─────────────────
function downloadReceipt() {
  window.print();
}
