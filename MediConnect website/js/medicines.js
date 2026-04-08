// ══════════════════════════════════════════════════════════
//  MediConnect — medicines.js
//  Loads medicines from admin localStorage → Razorpay → Receipt
// ══════════════════════════════════════════════════════════

const DEFAULT_MEDICINES = [
  { name:'Paracetamol 500mg',   brand:'Cipla',        category:'Pain Relief',    price:25,   discount:0,  stock:500, rx:'false', inStock:'true', desc:'Fever and mild pain relief.',        photo:'' },
  { name:'Amoxicillin 250mg',   brand:'GSK',          category:'Antibiotics',    price:85,   discount:10, stock:200, rx:'true',  inStock:'true', desc:'Broad-spectrum antibiotic.',         photo:'' },
  { name:'Metformin 500mg',     brand:'Sun Pharma',   category:'Diabetes',       price:45,   discount:5,  stock:300, rx:'true',  inStock:'true', desc:'Controls blood sugar levels.',       photo:'' },
  { name:'Amlodipine 5mg',      brand:'Lupin',        category:'Blood Pressure', price:55,   discount:0,  stock:250, rx:'true',  inStock:'true', desc:'Lowers blood pressure.',             photo:'' },
  { name:'Vitamin D3 60000 IU', brand:'HealthKart',   category:'Vitamins',       price:120,  discount:15, stock:400, rx:'false', inStock:'true', desc:'Weekly vitamin D supplement.',       photo:'' },
  { name:'Omeprazole 20mg',     brand:"Dr. Reddy's",  category:'Digestive',      price:38,   discount:0,  stock:350, rx:'false', inStock:'true', desc:'Reduces stomach acid.',              photo:'' },
  { name:'Cetirizine 10mg',     brand:'Mankind',      category:'Cold & Flu',     price:22,   discount:0,  stock:450, rx:'false', inStock:'true', desc:'Antihistamine for allergies.',       photo:'' },
  { name:'Aspirin 75mg',        brand:'Bayer',        category:'Heart Care',     price:30,   discount:0,  stock:600, rx:'false', inStock:'true', desc:'Blood thinner for heart care.',      photo:'' },
  { name:'Betadine Cream 20g',  brand:'Win-Medicare', category:'Skin Care',      price:65,   discount:5,  stock:200, rx:'false', inStock:'true', desc:'Antiseptic wound cream.',            photo:'' },
  { name:'Pantoprazole 40mg',   brand:'Zydus',        category:'Digestive',      price:49,   discount:0,  stock:320, rx:'false', inStock:'true', desc:'Treats acid reflux and GERD.',       photo:'' },
  { name:'Azithromycin 500mg',  brand:'Cipla',        category:'Antibiotics',    price:95,   discount:0,  stock:180, rx:'true',  inStock:'true', desc:'Antibiotic for infections.',         photo:'' },
  { name:'Vitamin B Complex',   brand:'Himalaya',     category:'Vitamins',       price:89,   discount:10, stock:500, rx:'false', inStock:'true', desc:'Daily B-vitamin supplement.',        photo:'' },
  { name:'Dolo 650',            brand:'Micro Labs',   category:'Pain Relief',    price:30,   discount:0,  stock:700, rx:'false', inStock:'true', desc:'Fever and body ache relief.',        photo:'' },
  { name:'Liv 52 DS',           brand:'Himalaya',     category:'Digestive',      price:155,  discount:5,  stock:250, rx:'false', inStock:'true', desc:'Liver health supplement.',           photo:'' },
  { name:'Combiflam Tablet',    brand:'Sanofi',       category:'Pain Relief',    price:42,   discount:0,  stock:400, rx:'false', inStock:'true', desc:'Ibuprofen + paracetamol combo.',     photo:'' },
  { name:'Montair LC',          brand:'Cipla',        category:'Cold & Flu',     price:120,  discount:0,  stock:200, rx:'true',  inStock:'true', desc:'Allergic rhinitis treatment.',       photo:'' },
];

let cart     = JSON.parse(localStorage.getItem('mc_cart') || '[]');
let allMeds  = [];
let filteredMeds = [];

function getMedicines() {
  const admin = JSON.parse(localStorage.getItem('mediconnect_medicines') || '[]');
  return admin.length ? admin : DEFAULT_MEDICINES;
}

function initMedicines() {
  allMeds      = getMedicines();
  filteredMeds = [...allMeds];
  renderMedicinesGrid(filteredMeds);
  updateCartUI();
}

function filterMedicines() {
  const q   = (document.getElementById('med-search')?.value   || '').toLowerCase();
  const cat = (document.getElementById('med-category')?.value || '').toLowerCase();
  filteredMeds = allMeds.filter(m =>
    (!q   || (m.name||'').toLowerCase().includes(q) || (m.brand||'').toLowerCase().includes(q)) &&
    (!cat || (m.category||'').toLowerCase() === cat)
  );
  const label = document.getElementById('med-result-label');
  if (label) label.textContent = filteredMeds.length + ' medicine' + (filteredMeds.length !== 1 ? 's' : '') + ' found';
  renderMedicinesGrid(filteredMeds);
}

function renderMedicinesGrid(meds) {
  const grid = document.getElementById('medicines-grid');
  if (!grid) return;

  grid.innerHTML = meds.length ? meds.map((m, i) => {
    const discPrice  = m.discount ? Math.round(m.price * (1 - m.discount/100)) : m.price;
    const inCart     = cart.find(c => c.name === m.name);
    const outOfStock = m.inStock === 'false' || m.inStock === false;

    return `
    <div class="col-md-6 col-lg-3">
      <div class="mc-card h-100 d-flex flex-column" style="transition:transform .2s;"
        onmouseover="this.style.transform='translateY(-3px)'"
        onmouseout="this.style.transform='translateY(0)'">
        <div style="height:100px;background:var(--bg-light,#f8faff);border-radius:10px;display:flex;align-items:center;justify-content:center;margin-bottom:14px;overflow:hidden;">
          ${m.photo ? `<img src="${m.photo}" style="width:100%;height:100%;object-fit:cover;border-radius:10px"/>` : '<span style="font-size:2.5rem;">💊</span>'}
        </div>
        <div class="flex-fill">
          <h6 class="fw-800 mb-1" style="font-size:.88rem;line-height:1.3">${m.name}</h6>
          <div class="text-muted small mb-1">${m.brand||''}</div>
          <span style="background:var(--bg-light,#f3f4f6);color:var(--text-muted,#666);padding:2px 8px;border-radius:10px;font-size:.72rem;font-weight:600;">${m.category}</span>
          ${m.rx==='true'||m.rx===true ? '<span style="background:#fff3cd;color:#856404;padding:2px 8px;border-radius:10px;font-size:.72rem;font-weight:700;margin-left:4px;">Rx</span>' : ''}
          <p class="text-muted small mt-2 mb-3" style="font-size:.78rem;line-height:1.4">${m.desc||''}</p>
        </div>
        <div>
          <div class="d-flex align-items-center gap-2 mb-3">
            <span class="fw-900" style="color:var(--primary,#0056b3);font-size:1.05rem;">₹${discPrice}</span>
            ${m.discount ? `<span class="text-muted small text-decoration-line-through">₹${m.price}</span><span style="background:#d4edda;color:#155724;padding:1px 7px;border-radius:10px;font-size:.72rem;font-weight:700;">${m.discount}% OFF</span>` : ''}
          </div>
          ${outOfStock
            ? '<button class="btn-outline-mc w-100 justify-content-center" disabled style="opacity:.5;cursor:not-allowed;">Out of Stock</button>'
            : inCart
              ? `<div class="d-flex align-items-center justify-content-between">
                  <button onclick="changeQty('${m.name}',-1)" style="width:32px;height:32px;border-radius:50%;border:2px solid var(--primary,#0056b3);background:white;cursor:pointer;font-size:1rem;font-weight:800;color:var(--primary,#0056b3);">−</button>
                  <span class="fw-700">${inCart.qty}</span>
                  <button onclick="changeQty('${m.name}',1)" style="width:32px;height:32px;border-radius:50%;border:2px solid var(--primary,#0056b3);background:white;cursor:pointer;font-size:1rem;font-weight:800;color:var(--primary,#0056b3);">+</button>
                  <button onclick="removeFromCart('${m.name}')" class="btn-outline-mc" style="padding:5px 10px;font-size:.78rem;color:#dc3545;border-color:#dc3545;">Remove</button>
                </div>`
              : `<button class="btn-primary-mc w-100 justify-content-center" onclick="addToCart('${m.name.replace(/'/g,"\\'")}',${discPrice},'${m.category}')">
                  <i class="fas fa-cart-plus me-1"></i>Add to Cart
                </button>`
          }
        </div>
      </div>
    </div>`;
  }).join('') : '<div class="col-12 text-center py-5 text-muted"><i class="fas fa-search fa-2x mb-3 d-block"></i>No medicines found.</div>';
}

// ── Cart ─────────────────────────────────────────────────
function addToCart(name, price, category) {
  const existing = cart.find(c => c.name === name);
  if (existing) existing.qty++;
  else cart.push({ name, price, category, qty:1 });
  saveCart(); updateCartUI(); filterMedicines();
  showSuccessToast('✅ ' + name + ' added to cart!');
}

function changeQty(name, delta) {
  const item = cart.find(c => c.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(c => c.name !== name);
  saveCart(); updateCartUI(); filterMedicines();
}

function removeFromCart(name) {
  cart = cart.filter(c => c.name !== name);
  saveCart(); updateCartUI(); filterMedicines();
}

function saveCart() {
  localStorage.setItem('mc_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const total  = cart.reduce((s,c) => s + c.qty, 0);
  const amount = cart.reduce((s,c) => s + c.price * c.qty, 0);
  const cartCount = document.getElementById('cart-count');
  if (cartCount) cartCount.textContent = total;
  const summary     = document.getElementById('cart-summary');
  const summaryText = document.getElementById('cart-summary-text');
  if (summary) {
    if (total > 0) {
      summary.style.display = 'flex';
      summary.classList.remove('d-none');
      if (summaryText) summaryText.textContent = `${total} item${total>1?'s':''} · ₹${amount}`;
    } else {
      summary.style.display = 'none';
      summary.classList.add('d-none');
    }
  }
}

function openCart() {
  const body      = document.getElementById('cart-body');
  const footer    = document.getElementById('cart-footer');
  const cartModalEl = document.getElementById('cartModal');
  const cartSummary = document.getElementById('cart-summary');

  if (!body) return;

  // ── FIX: Hide floating cart bar when modal opens ──
  if (cartSummary) cartSummary.style.display = 'none';

  if (!cart.length) {
    body.innerHTML = '<p class="text-center text-muted py-4"><i class="fas fa-shopping-cart fa-2x mb-3 d-block" style="opacity:.3"></i>Your cart is empty.</p>';
    if (footer) footer.style.display = 'none';

    const modal = new bootstrap.Modal(cartModalEl);
    modal.show();

    // ── FIX: Restore floating bar when modal closes ──
    cartModalEl.addEventListener('hidden.bs.modal', function () {
      updateCartUI();
    }, { once: true });

    return;
  }

  const total = cart.reduce((s,c) => s + c.price * c.qty, 0);
  body.innerHTML = `
    <table class="table">
      <thead><tr><th>Medicine</th><th>Qty</th><th>Price</th><th></th></tr></thead>
      <tbody>${cart.map(c => `
        <tr>
          <td><strong>${c.name}</strong><br/><small class="text-muted">${c.category}</small></td>
          <td><div class="d-flex align-items-center gap-2">
            <button onclick="changeQty('${c.name}',-1);openCart();" style="width:28px;height:28px;border-radius:50%;border:1.5px solid #dde;background:white;cursor:pointer;">−</button>
            <strong>${c.qty}</strong>
            <button onclick="changeQty('${c.name}',1);openCart();" style="width:28px;height:28px;border-radius:50%;border:1.5px solid #dde;background:white;cursor:pointer;">+</button>
          </div></td>
          <td><strong>₹${c.price * c.qty}</strong></td>
          <td><button onclick="removeFromCart('${c.name}');openCart();" style="border:none;background:none;color:#dc3545;cursor:pointer;"><i class="fas fa-trash"></i></button></td>
        </tr>`).join('')}
      </tbody>
    </table>
    <div class="d-flex justify-content-between align-items-center p-3" style="background:var(--bg-light,#f8faff);border-radius:10px;">
      <div><strong>Total: ₹${total}</strong> ${total >= 299 ? '<span class="text-success small ms-2">✅ Free Delivery</span>' : `<span class="text-muted small ms-2">(₹${299-total} more for free delivery)</span>`}</div>
    </div>`;

  if (footer) {
    footer.style.display = 'flex';
    footer.innerHTML = `
      <button class="btn-outline-mc" data-bs-dismiss="modal">Continue Shopping</button>
      <button class="btn-primary-mc" onclick="checkout()"><i class="fas fa-lock me-1"></i>Pay Securely · ₹${total}</button>`;
  }

  const modal = new bootstrap.Modal(cartModalEl);
  modal.show();

  // ── FIX: Restore floating bar when modal closes ──
  cartModalEl.addEventListener('hidden.bs.modal', function () {
    updateCartUI();
  }, { once: true });
}

function checkout() {
  if (!cart.length) return;
  if (!isLoggedIn()) { localStorage.setItem("mc_return_url","medicines.html"); if(confirm("Please login to place an order.\n\nGo to login page?")) window.location.href="login.html"; return; }
  const user  = getUser() || {};
  const total = cart.reduce((s,c) => s + c.price * c.qty, 0);

  bootstrap.Modal.getInstance(document.getElementById('cartModal'))?.hide();

  openRazorpayCheckout({
    amount     : total,
    description: 'Medicine Order – MediConnect',
    name       : user.name  || 'Patient',
    phone      : user.phone || '',
    onSuccess: function(paymentId) {
      // ── Save order for admin dashboard ──
      const orders = JSON.parse(localStorage.getItem('mediconnect_orders') || '[]');
      orders.unshift({ name:user.name||'Guest', phone:user.phone||'—', items:cart.map(c=>({name:c.name,qty:c.qty,price:c.price})), total, paymentId, date:new Date().toISOString() });
      localStorage.setItem('mediconnect_orders', JSON.stringify(orders));

      // ── Save receipt ──
      localStorage.setItem('mc_last_receipt', JSON.stringify({
        receiptNo      : 'MC' + Date.now().toString().slice(-8),
        txnId          : paymentId,
        customer       : user.name  || 'Patient',
        phone          : user.phone || '—',
        service        : 'Medicine Order',
        doctor         : cart.map(c=>`${c.name} ×${c.qty}`).join(', '),
        specialization : 'Online Pharmacy',
        date           : new Date().toISOString().split('T')[0],
        slot           : 'Home Delivery',
        payment        : 'Razorpay',
        amount         : total,
        status         : 'Paid'
      }));

      // Clear cart
      cart = [];
      saveCart();
      updateCartUI();

      // Personal history
      var receiptData = JSON.parse(localStorage.getItem('mc_last_receipt'));
      saveToUserHistory({ type:'medicine', label:'Medicine Order', sub:'Home Delivery', date:new Date().toLocaleDateString('en-IN'), amount:total, txnId:paymentId, receiptData:receiptData });

      showSuccessToast('✅ Order placed! Redirecting to receipt…');
      setTimeout(() => { window.location.href = 'receipt.html'; }, 1500);
    }
  });
}

function handlePrescription(input) {
  if (!input.files[0]) return;
  const nameEl = document.getElementById('prescription-name');
  if (nameEl) nameEl.textContent = '✅ ' + input.files[0].name;

  const reader = new FileReader();
  reader.onload = e => {
    const user = JSON.parse(localStorage.getItem('mc_profile') || '{}');
    const prescriptions = JSON.parse(localStorage.getItem('mediconnect_prescriptions') || '[]');
    prescriptions.unshift({ name:user.name||'Guest', phone:user.phone||'—', image:e.target.result, date:new Date().toISOString() });
    localStorage.setItem('mediconnect_prescriptions', JSON.stringify(prescriptions));
  };
  reader.readAsDataURL(input.files[0]);
}

document.addEventListener('DOMContentLoaded', initMedicines);