// ============================================================
//  MediConnect — login-db-patch.js
//  ADD these functions to your login.html <script> section
//  They REPLACE your existing loginSuccess() function
// ============================================================

// ── Called after successful login/signup ─────────────────────
function loginSuccess(user) {
  // 1. Save to localStorage (existing behavior)
  saveUser(user);
  saveToMcUsers(user);  // also saves to Supabase via auth.js

  // 2. Redirect
  var returnUrl = localStorage.getItem('mc_return_url') || 'index.html';
  localStorage.removeItem('mc_return_url');
  window.location.href = returnUrl;
}

// ── Email Signup — save to Supabase ──────────────────────────
async function handleSignup() {
  var name     = document.getElementById('reg-name')?.value.trim();
  var phone    = document.getElementById('reg-phone')?.value.trim().replace(/\D/g,'');
  var email    = document.getElementById('reg-email')?.value.trim();
  var password = document.getElementById('reg-password')?.value;

  // Validation
  if (!name || !phone || !password) {
    showAuthError('Please fill all required fields.');
    return;
  }
  if (phone.length < 10) {
    showAuthError('Enter a valid 10-digit phone number.');
    return;
  }
  if (password.length < 6) {
    showAuthError('Password must be at least 6 characters.');
    return;
  }

  // Check if user exists in localStorage
  var users = JSON.parse(localStorage.getItem('mc_users') || '[]');
  var exists = users.find(function(u) {
    return u.phone === phone || (email && u.email === email);
  });
  if (exists) {
    showAuthError('Account already exists. Please login.');
    return;
  }

  var user = {
    name:     name,
    phone:    phone,
    email:    email || null,
    password: password,  // NOTE: store hashed in production
    role:     'patient',
    joined:   new Date().toISOString()
  };

  // Save to Supabase first (async)
  if (typeof dbSaveUser !== 'undefined') {
    try {
      var dbUser = await dbSaveUser(user);
      if (dbUser && dbUser.id) user.db_id = dbUser.id;
    } catch(e) {
      console.warn('DB save failed, using localStorage only:', e);
    }
  }

  loginSuccess(user);
}

// ── Email Login ───────────────────────────────────────────────
async function handleLogin() {
  var identifier = document.getElementById('login-identifier')?.value.trim();
  var password   = document.getElementById('login-password')?.value;

  if (!identifier || !password) {
    showAuthError('Please enter your phone/email and password.');
    return;
  }

  // Admin check
  if (identifier === 'admin@mediconnect.in' && password === 'admin@123') {
    var adminUser = { name:'Admin', email:'admin@mediconnect.in', role:'admin' };
    saveUser(adminUser);
    localStorage.setItem('mc_admin', 'true');
    window.location.href = 'admin.html';
    return;
  }

  // Try Supabase first
  if (typeof dbFindUser !== 'undefined') {
    try {
      var dbUser = await dbFindUser(identifier);
      if (dbUser && dbUser.password === password) {
        loginSuccess(dbUser);
        return;
      }
    } catch(e) {
      console.warn('DB login check failed:', e);
    }
  }

  // Fallback: localStorage
  var users = JSON.parse(localStorage.getItem('mc_users') || '[]');
  var user = users.find(function(u) {
    return (u.email === identifier || u.phone === identifier) && u.password === password;
  });

  if (user) {
    loginSuccess(user);
  } else {
    showAuthError('Invalid credentials. Please check and try again.');
  }
}

// ── Google Sign-In callback ───────────────────────────────────
async function handleGoogleCredential(response) {
  try {
    // Decode JWT from Google
    var payload = JSON.parse(atob(response.credential.split('.')[1]));
    var user = {
      name:     payload.name,
      email:    payload.email,
      photo:    payload.picture,
      googleId: payload.sub,
      role:     'patient',
      joined:   new Date().toISOString()
    };

    // Save to Supabase
    if (typeof dbSaveUser !== 'undefined') {
      try {
        var dbUser = await dbSaveUser(user);
        if (dbUser && dbUser.id) user.db_id = dbUser.id;
      } catch(e) {
        console.warn('Google user DB save failed:', e);
      }
    }

    loginSuccess(user);
  } catch(e) {
    showAuthError('Google Sign-In failed. Please try again.');
    console.error(e);
  }
}

function showAuthError(msg) {
  var el = document.getElementById('auth-error') ||
           document.getElementById('login-error') ||
           document.getElementById('reg-error');
  if (el) {
    el.innerHTML = '<div style="color:#dc2626;background:#fef2f2;padding:10px 14px;border-radius:8px;font-size:.88rem;margin-top:8px;"><i class="fas fa-exclamation-circle me-2"></i>' + msg + '</div>';
  } else {
    alert(msg);
  }
}