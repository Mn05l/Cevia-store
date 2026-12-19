(function () {
  // login data is saved in the browser
  const USERS_KEY = 'cevia_users';
  const SESSION_KEY = 'cevia_user';
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function readUsers() {
    try {
      const parsed = JSON.parse(localStorage.getItem(USERS_KEY));
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function writeUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch (error) {
      return false;
    }
  }

  function getSession() {
    const stores = [localStorage, sessionStorage];
    for (const store of stores) {
      try {
        const raw = store.getItem(SESSION_KEY);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.email) return parsed;
      } catch (error) {}
    }
    return null;
  }

  function saveSession(user, persist) {
    const payload = JSON.stringify({
      name: user.name,
      email: user.email,
      signedInAt: new Date().toISOString()
    });
    clearSession();
    try {
      const target = persist ? localStorage : sessionStorage;
      target.setItem(SESSION_KEY, payload);
      return true;
    } catch (error) {
      return false;
    }
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (error) {}
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {}
  }

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    const hasError = Boolean(message);
    input.classList.toggle('is-invalid', hasError);
    input.setAttribute('aria-invalid', hasError ? 'true' : 'false');
    errorEl.textContent = message || '';
  }

  function showStatus(el, message, isSuccess) {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      el.classList.remove('is-success');
      return;
    }
    el.textContent = message;
    el.classList.toggle('is-success', Boolean(isSuccess));
    el.hidden = false;
  }

  function initPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach((button) => {
      const targetId = button.dataset.togglePassword;
      const input = document.getElementById(targetId);
      if (!input) return;

      button.addEventListener('click', () => {
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        button.textContent = showing ? 'Show' : 'Hide';
        button.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      });
    });
  }

  const eyebrowEl = document.getElementById('auth-eyebrow');
  const headingEl = document.getElementById('auth-heading');
  const subtitleEl = document.getElementById('auth-subtitle');
  const defaultHeader = {
    eyebrow: eyebrowEl ? eyebrowEl.textContent : '',
    heading: headingEl ? headingEl.textContent : '',
    subtitle: subtitleEl ? subtitleEl.textContent : ''
  };

  function syncSessionView() {
    const sessionBox = document.getElementById('auth-session');
    const formWrap = document.getElementById('auth-form-wrap');
    const tabsEl = document.getElementById('auth-tabs');

    if (!sessionBox || !formWrap) return;

    const current = getSession();
    if (current) {
      if (eyebrowEl) eyebrowEl.textContent = 'Signed In';
      if (headingEl) headingEl.textContent = `Welcome, ${current.name}`;
      if (subtitleEl) {
        subtitleEl.textContent = `Signed in as ${current.email}. Your details will pre-fill at checkout.`;
      }
      if (tabsEl) tabsEl.hidden = true;
      formWrap.hidden = true;
      sessionBox.hidden = false;
    } else {
      if (eyebrowEl) eyebrowEl.textContent = defaultHeader.eyebrow;
      if (headingEl) headingEl.textContent = defaultHeader.heading;
      if (subtitleEl) subtitleEl.textContent = defaultHeader.subtitle;
      sessionBox.hidden = true;
      if (tabsEl) tabsEl.hidden = false;
      formWrap.hidden = false;
    }
  }

  function initSignOut(statusEl) {
    const btn = document.getElementById('auth-signout-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      clearSession();
      syncSessionView();
      showStatus(statusEl, 'You have been signed out.', true);
    });
  }

  // login
  function initLoginForm(statusEl) {
    const form = document.getElementById('login-form');
    if (!form) return;

    const emailField = {
      input: document.getElementById('login-email'),
      error: document.getElementById('login-email-error')
    };
    const passwordField = {
      input: document.getElementById('login-password'),
      error: document.getElementById('login-password-error')
    };
    const rememberBox = document.getElementById('login-remember');

    [emailField, passwordField].forEach(({ input, error }) => {
      input.addEventListener('input', () => {
        setFieldError(input, error, '');
        showStatus(statusEl, '');
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      showStatus(statusEl, '');

      let firstInvalid = null;
      const email = emailField.input.value.trim().toLowerCase();
      const password = passwordField.input.value;

      if (!EMAIL_PATTERN.test(email)) {
        setFieldError(emailField.input, emailField.error, 'Enter a valid email address.');
        firstInvalid = emailField.input;
      }

      if (!password) {
        setFieldError(passwordField.input, passwordField.error, 'Enter your password.');
        if (!firstInvalid) firstInvalid = passwordField.input;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const users = readUsers();
      const match = users.find((u) => u.email === email && u.password === password);

      if (!match) {
        showStatus(
          statusEl,
          'Incorrect email or password. If you are new here, create an account first.',
          false
        );
        passwordField.input.focus();
        return;
      }

      if (!saveSession(match, Boolean(rememberBox && rememberBox.checked))) {
        showStatus(statusEl, 'Could not save your session in browser storage.', false);
        return;
      }

      form.reset();
      syncSessionView();
    });
  }

  // register
  function initRegisterForm(statusEl) {
    const form = document.getElementById('register-form');
    if (!form) return;

    const nameField = {
      input: document.getElementById('register-name'),
      error: document.getElementById('register-name-error')
    };
    const emailField = {
      input: document.getElementById('register-email'),
      error: document.getElementById('register-email-error')
    };
    const passwordField = {
      input: document.getElementById('register-password'),
      error: document.getElementById('register-password-error')
    };
    const confirmField = {
      input: document.getElementById('register-confirm'),
      error: document.getElementById('register-confirm-error')
    };
    const termsField = {
      input: document.getElementById('register-terms'),
      error: document.getElementById('register-terms-error')
    };

    [nameField, emailField, passwordField, confirmField, termsField].forEach(({ input, error }) => {
      const clear = () => {
        setFieldError(input, error, '');
        showStatus(statusEl, '');
      };
      input.addEventListener('input', clear);
      input.addEventListener('change', clear);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      showStatus(statusEl, '');

      let firstInvalid = null;
      function fail(field, message) {
        setFieldError(field.input, field.error, message);
        if (!firstInvalid) firstInvalid = field.input;
      }

      const name = nameField.input.value.trim();
      const email = emailField.input.value.trim().toLowerCase();
      const password = passwordField.input.value;
      const confirm = confirmField.input.value;

      if (name.length < 2) {
        fail(nameField, 'Enter your full name (at least 2 characters).');
      }

      if (!EMAIL_PATTERN.test(email)) {
        fail(emailField, 'Enter a valid email address.');
      }

      if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
        fail(passwordField, 'Password must be at least 8 characters and include a letter and a number.');
      }

      if (!confirm || confirm !== password) {
        fail(confirmField, 'Passwords do not match.');
      }

      if (!termsField.input.checked) {
        fail(termsField, 'Please accept the Terms & Conditions and Privacy Policy.');
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const users = readUsers();
      if (users.some((u) => u.email === email)) {
        fail(emailField, 'An account with this email already exists.');
        emailField.input.focus();
        return;
      }

      const newUser = {
        name,
        email,
        password,
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      if (!writeUsers(users) || !saveSession(newUser, true)) {
        showStatus(statusEl, 'Could not save your account in browser storage.', false);
        return;
      }

      form.reset();
      syncSessionView();
    });
  }

  const statusEl = document.getElementById('auth-status');
  initPasswordToggles();
  initSignOut(statusEl);
  initLoginForm(statusEl);
  initRegisterForm(statusEl);
  syncSessionView();
})();
