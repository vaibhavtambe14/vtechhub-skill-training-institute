/* =============================================
   VTECHHUB — Main JavaScript
   Theme Toggle + Auth System + UI
   ============================================= */

/* =============================================
   THEME TOGGLE
   ============================================= */
const THEME_KEY = 'vtechhub-theme';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) {
    applyTheme(saved);
  } else {
    // Default dark
    applyTheme('dark');
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

// Run immediately before DOM renders to prevent flash
initTheme();

/* =============================================
   AUTH SYSTEM
   ============================================= */
const AUTH_KEY = 'vtechhub-user';

function getUser() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_KEY));
  } catch { return null; }
}

function saveUser(user) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem(AUTH_KEY);
  updateNavAuth();
}

function updateNavAuth() {
  const user = getUser();
  const authBtns = document.querySelectorAll('.nav-auth-btns');
  const navUsers = document.querySelectorAll('.nav-user-wrap');

  authBtns.forEach(el => {
    el.style.display = user ? 'none' : 'flex';
  });
  navUsers.forEach(el => {
    el.style.display = user ? 'flex' : 'none';
    if (user) {
      const initials = user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
      const avatarEl = el.querySelector('.nav-user-avatar');
      const nameEl = el.querySelector('.nav-user-name');
      if (avatarEl) avatarEl.textContent = initials;
      if (nameEl) nameEl.textContent = user.name.split(' ')[0];
    }
  });
}

/* =============================================
   DOM READY
   ============================================= */
window.addEventListener('DOMContentLoaded', () => {

  /* ---- NAVBAR: Scroll ---- */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  /* ---- HAMBURGER ---- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
    document.addEventListener('click', e => {
      if (navbar && !navbar.contains(e.target)) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
      }
    });
  }

  /* ---- THEME TOGGLE BUTTON ---- */
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.addEventListener('click', toggleTheme);
  });

  /* ---- SCROLL REVEAL ---- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ---- COURSES FILTER ---- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const courseCards = document.querySelectorAll('.course-card-full');
  if (filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.dataset.filter;
        courseCards.forEach(card => {
          const match = filter === 'all' || card.dataset.cat === filter;
          card.classList.toggle('hidden', !match);
          if (match) {
            card.style.animation = 'none';
            card.offsetHeight;
            card.style.animation = 'fadeIn 0.4s ease forwards';
          }
        });
      });
    });
  }

  /* ---- CONTACT FORM VALIDATION + FORMSPREE + LOCALSTORAGE ---- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      // Field definitions with enhanced validation
      const fnameEl = document.getElementById('fname');
      const phoneEl = document.getElementById('phone');
      const emailEl = document.getElementById('email');
      const messageEl = document.getElementById('message');
      const courseEl = document.getElementById('course');

      // Clear all previous errors
      [fnameEl, phoneEl, emailEl, messageEl].forEach(el => {
        if (el) { el.classList.remove('error'); }
      });
      ['fnameError', 'phoneError', 'emailError', 'messageError'].forEach(id => {
        const errEl = document.getElementById(id);
        if (errEl) errEl.textContent = '';
      });

      // Name validation
      if (!fnameEl.value.trim() || fnameEl.value.trim().length < 2) {
        fnameEl.classList.add('error');
        document.getElementById('fnameError').textContent = 'Please enter your full name (min 2 characters).';
        valid = false;
      }

      // Phone validation (10-digit Indian format starting with 6-9)
      const phoneRaw = phoneEl.value.replace(/[\s\+\-]/g, '');
      const phoneDigits = phoneRaw.startsWith('91') ? phoneRaw.slice(2) : phoneRaw;
      if (!phoneDigits || !/^[6-9]\d{9}$/.test(phoneDigits)) {
        phoneEl.classList.add('error');
        document.getElementById('phoneError').textContent = 'Enter valid 10-digit Indian phone number (starting with 6-9).';
        valid = false;
      }

      // Email validation
      if (!emailEl.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
        emailEl.classList.add('error');
        document.getElementById('emailError').textContent = 'Please enter a valid email address.';
        valid = false;
      }

      // Message validation
      if (!messageEl.value.trim() || messageEl.value.trim().length < 10) {
        messageEl.classList.add('error');
        document.getElementById('messageError').textContent = 'Please enter your message (min 10 characters).';
        valid = false;
      }

      if (valid) {
        const btn = document.getElementById('submitBtn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

        // Save to localStorage
        const studentData = {
          name: fnameEl.value.trim(),
          email: emailEl.value.trim(),
          phone: phoneEl.value.trim(),
          course: courseEl ? courseEl.value : '',
          date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
          timestamp: Date.now()
        };
        const students = JSON.parse(localStorage.getItem('vtechhub-students') || '[]');
        students.push(studentData);
        localStorage.setItem('vtechhub-students', JSON.stringify(students));

        // Formspree submission (replace YOUR_FORM_ID with actual ID)
        const formAction = contactForm.getAttribute('action');
        const formData = new FormData(contactForm);

        fetch(formAction, {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' }
        }).then(response => {
          btn.disabled = false;
          btn.innerHTML = 'Get Free Career Guidance <i class="fas fa-paper-plane"></i>';
          if (response.ok) {
            contactForm.reset();
            const successEl = document.getElementById('formSuccess');
            if (successEl) {
              successEl.innerHTML = '<i class="fas fa-check-circle"></i> Thank you, ' + studentData.name.split(' ')[0] + '! We\'ll contact you within 24 hours.';
              successEl.classList.add('show');
              setTimeout(() => successEl.classList.remove('show'), 6000);
            }
          } else {
            // Fallback — still saved to localStorage, show success
            contactForm.reset();
            const successEl = document.getElementById('formSuccess');
            if (successEl) {
              successEl.innerHTML = '<i class="fas fa-check-circle"></i> Your details have been saved! We\'ll reach out soon, ' + studentData.name.split(' ')[0] + '.';
              successEl.classList.add('show');
              setTimeout(() => successEl.classList.remove('show'), 6000);
            }
          }
        }).catch(() => {
          // Network error — still saved to localStorage
          btn.disabled = false;
          btn.innerHTML = 'Get Free Career Guidance <i class="fas fa-paper-plane"></i>';
          contactForm.reset();
          const successEl = document.getElementById('formSuccess');
          if (successEl) {
            successEl.innerHTML = '<i class="fas fa-check-circle"></i> Your details have been saved! We\'ll reach out soon, ' + studentData.name.split(' ')[0] + '.';
            successEl.classList.add('show');
            setTimeout(() => successEl.classList.remove('show'), 6000);
          }
        });
      }
    });
    // Live clear errors on input
    contactForm.querySelectorAll('input, textarea, select').forEach(el => {
      el.addEventListener('input', () => {
        el.classList.remove('error');
        const errEl = document.getElementById(el.id + 'Error');
        if (errEl) errEl.textContent = '';
      });
    });
  }

  /* ---- SMOOTH SCROLL ---- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ---- HERO ENTRANCE ANIMATION ---- */
  const heroContent = document.querySelector('.hero-content');
  if (heroContent) {
    heroContent.style.opacity = '0';
    heroContent.style.transform = 'translateY(40px)';
    setTimeout(() => {
      heroContent.style.transition = 'opacity 1s ease, transform 1s ease';
      heroContent.style.opacity = '1';
      heroContent.style.transform = 'translateY(0)';
    }, 100);
  }

  /* ---- ANIMATED COUNTER ---- */
  function animateCounter(el, target, duration = 1800) {
    let start = 0;
    const step = target / (duration / 16);
    const suffix = el.dataset.suffix || '';
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { el.textContent = target + suffix; clearInterval(timer); }
      else { el.textContent = Math.floor(start) + suffix; }
    }, 16);
  }
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const nums = entry.target.querySelectorAll('.stat-num, .hstat-num, .ft-stat span');
        nums.forEach(num => {
          const text = num.textContent;
          const match = text.match(/(\d+)(\+|%)?/);
          if (match) { const val = parseInt(match[1]); const sfx = match[2] || ''; num.dataset.suffix = sfx; animateCounter(num, val); }
        });
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('.hero-stats, .stats-strip, .ft-stats').forEach(el => counterObserver.observe(el));

  /* ---- AUTH MODAL SYSTEM ---- */
  initAuthModal();

  /* ---- LOGOUT BUTTONS ---- */
  document.querySelectorAll('.btn-logout').forEach(btn => {
    btn.addEventListener('click', () => { logoutUser(); });
  });

  /* ---- UPDATE NAV AUTH STATE ---- */
  updateNavAuth();
});

/* =============================================
   AUTH MODAL
   ============================================= */
function initAuthModal() {
  const overlay = document.getElementById('authOverlay');
  if (!overlay) return;

  // Tab switching
  const tabs = overlay.querySelectorAll('.auth-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      overlay.querySelectorAll('.auth-panel').forEach(p => p.classList.remove('active'));
      const panel = overlay.querySelector('#panel-' + target);
      if (panel) panel.classList.add('active');
      clearAuthAlerts();
    });
  });

  // Close button
  overlay.querySelector('.auth-close')?.addEventListener('click', () => closeAuthModal());

  // Close on backdrop click
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeAuthModal();
  });

  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeAuthModal();
  });

  // LOGIN FORM
  const loginForm = overlay.querySelector('#loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const email = loginForm.querySelector('#loginEmail').value.trim();
      const password = loginForm.querySelector('#loginPassword').value;
      clearAuthAlerts();
      let valid = true;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError(loginForm, 'loginEmail', 'Please enter a valid email.'); valid = false;
      }
      if (!password) {
        showFieldError(loginForm, 'loginPassword', 'Password is required.'); valid = false;
      }
      if (!valid) return;

      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';

            setTimeout(() => {
        // Admin hardcoded check
        if (email.toLowerCase() === 'admin@vtechhub.in' && password === 'admin123') {
           btn.disabled = false;
           btn.innerHTML = 'Sign In <i class="fas fa-arrow-right"></i>';
           saveUser({ name: 'Admin', email: 'admin@vtechhub.in', role: 'admin' });
           showAlert('loginAlert', 'success', '<i class="fas fa-check-circle"></i> Admin login successful! Redirecting...');
           setTimeout(() => { window.location.href = 'admin.html'; }, 1200);
           return;
        }

        // Retrieve stored users
        const users = getStoredUsers();
        const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        btn.disabled = false;
        btn.innerHTML = 'Sign In <i class="fas fa-arrow-right"></i>';

        if (!found) {
          showAlert('loginAlert', 'error', '<i class="fas fa-exclamation-circle"></i> No account found with this email. Please sign up.');
          return;
        }
        if (found.password !== btoa(password)) {
          showAlert('loginAlert', 'error', '<i class="fas fa-exclamation-circle"></i> Incorrect password. Please try again.');
          return;
        }

        saveUser({ name: found.name, email: found.email, role: 'user' });
        showAlert('loginAlert', 'success', '<i class="fas fa-check-circle"></i> Welcome back, ' + found.name.split(' ')[0] + '! Redirecting...');
        setTimeout(() => { window.location.href = 'user-dashboard.html'; }, 1200);
      }, 1000);
    });
    // live clear errors
    loginForm.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => clearFieldError(inp));
    });
  }

  // SIGNUP FORM
  const signupForm = overlay.querySelector('#signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', e => {
      e.preventDefault();
      const name = signupForm.querySelector('#signupName').value.trim();
      const email = signupForm.querySelector('#signupEmail').value.trim();
      const password = signupForm.querySelector('#signupPassword').value;
      clearAuthAlerts();
      let valid = true;

      if (!name || name.length < 2) {
        showFieldError(signupForm, 'signupName', 'Please enter your full name.'); valid = false;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFieldError(signupForm, 'signupEmail', 'Please enter a valid email.'); valid = false;
      }
      if (!password || password.length < 6) {
        showFieldError(signupForm, 'signupPassword', 'Password must be at least 6 characters.'); valid = false;
      }
      if (!valid) return;

      const users = getStoredUsers();
      if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        showAlert('signupAlert', 'error', '<i class="fas fa-exclamation-circle"></i> An account with this email already exists. Please sign in.');
        return;
      }

      const btn = signupForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';

      setTimeout(() => {
        users.push({ name, email, password: btoa(password) });
        localStorage.setItem('vtechhub-users', JSON.stringify(users));
        saveUser({ name, email, role: 'user' });

        btn.disabled = false;
        btn.innerHTML = 'Create Account <i class="fas fa-arrow-right"></i>';
        showAlert('signupAlert', 'success', '<i class="fas fa-check-circle"></i> Account created! Welcome to VTechHub, ' + name.split(' ')[0] + '!');
        setTimeout(() => { window.location.href = 'user-dashboard.html'; }, 1200);
      }, 1000);
    });

    signupForm.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => clearFieldError(inp));
    });
  }

  // Password visibility toggles
  overlay.querySelectorAll('.pass-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.previousElementSibling;
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.innerHTML = isText ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });
  });

  // Switch panel links
  overlay.querySelectorAll('[data-switch]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.switch;
      const tab = overlay.querySelector('[data-tab="' + target + '"]');
      if (tab) tab.click();
    });
  });

  // Forgot password
  overlay.querySelector('#forgotBtn')?.addEventListener('click', () => {
    const email = overlay.querySelector('#loginEmail')?.value.trim();
    clearAuthAlerts();
    if (!email) {
      showAlert('loginAlert', 'error', '<i class="fas fa-info-circle"></i> Enter your email above first, then click Forgot Password.');
      return;
    }
    const users = getStoredUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      showAlert('loginAlert', 'error', '<i class="fas fa-exclamation-circle"></i> No account found with this email.');
    } else {
      showAlert('loginAlert', 'success', '<i class="fas fa-envelope"></i> Password reset instructions sent to ' + email + ' (demo mode).');
    }
  });
}

function openAuthModal(tab) {
  const overlay = document.getElementById('authOverlay');
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  if (tab) {
    const tabEl = overlay.querySelector('[data-tab="' + tab + '"]');
    if (tabEl) tabEl.click();
  }
}

function closeAuthModal() {
  const overlay = document.getElementById('authOverlay');
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem('vtechhub-users')) || [];
  } catch { return []; }
}

function showFieldError(form, id, msg) {
  const input = form.querySelector('#' + id);
  const errEl = form.querySelector('#' + id + 'Error');
  if (input) input.classList.add('error');
  if (errEl) errEl.textContent = msg;
}

function clearFieldError(input) {
  input.classList.remove('error');
  const errEl = document.getElementById(input.id + 'Error');
  if (errEl) errEl.textContent = '';
}

function showAlert(id, type, html) {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = 'auth-alert ' + type + ' show';
  el.innerHTML = html;
  setTimeout(() => el.classList.remove('show'), 5000);
}

function clearAuthAlerts() {
  document.querySelectorAll('.auth-alert').forEach(el => el.classList.remove('show'));
  document.querySelectorAll('.auth-form input.error, .auth-form .error').forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.auth-form .form-error').forEach(el => el.textContent = '');
}

function updateStrengthBar(password) {
  const bars = document.querySelectorAll('.strength-bar span');
  const label = document.querySelector('.strength-label');
  if (!bars.length) return;
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const colors = ['#EF4444', '#F59E0B', '#EAB308', '#22C55E', '#06B6D4'];
  const labels = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  bars.forEach((bar, i) => {
    bar.style.background = i < score ? colors[score - 1] : 'var(--card-border)';
  });
  if (label) {
    label.textContent = password ? labels[score - 1] || '' : '';
    label.style.color = password ? colors[score - 1] : 'var(--text-dim)';
  }
}

/* Fade-in keyframe for filtered cards */
const style = document.createElement('style');
style.textContent = `@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`;
document.head.appendChild(style);
