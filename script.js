/* King Cleaning — progressive enhancement only.
   The quote form is a plain HTML POST and works with JavaScript disabled. */
(function () {
  'use strict';

  var form = document.getElementById('quote-form');
  var successBox = document.getElementById('form-success');
  var errorBox = document.getElementById('form-error');
  var pageField = document.getElementById('page-field');
  var submitBtn = document.getElementById('form-submit');
  var yearEl = document.getElementById('year');

  /* Current year in the footer */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* _page = where the visitor should return to after submitting */
  if (pageField) {
    pageField.value = window.location.href;
  }

  /* Take over validation only when JS is available, so visitors without it
     still get the browser's native required-field checks. */
  if (form) {
    form.noValidate = true;
  }

  /* ---- Confirmation after a plain (no-JS) HTML submission ---- */
  function showSuccess(scroll) {
    if (!successBox) return;
    successBox.hidden = false;
    if (form) form.hidden = true;
    if (scroll) {
      successBox.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'center'
      });
    }
    successBox.setAttribute('tabindex', '-1');
    successBox.focus({ preventScroll: true });
  }

  try {
    if (new URLSearchParams(window.location.search).get('submitted') === '1') {
      showSuccess(true);
    }
  } catch (e) { /* URLSearchParams unavailable — plain form still worked */ }

  /* ---- Validation helpers ---- */
  function clearFieldError(input) {
    input.removeAttribute('aria-invalid');
    var wrap = input.closest('.field');
    if (!wrap) return;
    var msg = wrap.querySelector('.field-msg');
    if (msg) msg.remove();
  }

  function setFieldError(input, message) {
    input.setAttribute('aria-invalid', 'true');
    var wrap = input.closest('.field');
    if (!wrap) return;
    var msg = wrap.querySelector('.field-msg');
    if (!msg) {
      msg = document.createElement('p');
      msg.className = 'field-msg';
      wrap.appendChild(msg);
    }
    msg.textContent = message;
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function validate() {
    var problems = [];
    var checks = [
      { id: 'name', label: 'your name' },
      { id: 'phone', label: 'a phone number' },
      { id: 'email', label: 'an email address' },
      { id: 'service', label: 'the service you need' }
    ];

    checks.forEach(function (check) {
      var input = document.getElementById(check.id);
      if (!input) return;
      clearFieldError(input);

      if (!input.value.trim()) {
        setFieldError(input, 'Please enter ' + check.label + '.');
        problems.push(input);
        return;
      }
      if (check.id === 'email' && !isEmail(input.value)) {
        setFieldError(input, 'Please enter a valid email address.');
        problems.push(input);
        return;
      }
      if (check.id === 'phone' && input.value.replace(/[^0-9]/g, '').length < 7) {
        setFieldError(input, 'Please enter a phone number we can reach you on.');
        problems.push(input);
      }
    });

    return problems;
  }

  /* Live-clear errors as the visitor fixes them */
  if (form) {
    form.addEventListener('input', function (event) {
      var target = event.target;
      if (target && target.matches('input, select, textarea') && target.getAttribute('aria-invalid')) {
        clearFieldError(target);
      }
    });
  }

  /* ---- fetch() submission to the same action URL ---- */
  if (form) {
    form.addEventListener('submit', function (event) {
      if (pageField) pageField.value = window.location.href;

      var problems = validate();
      if (problems.length) {
        event.preventDefault();
        if (errorBox) {
          errorBox.hidden = false;
          errorBox.textContent = 'Please check the highlighted fields and try again.';
        }
        problems[0].focus();
        return;
      }

      if (errorBox) { errorBox.hidden = true; errorBox.textContent = ''; }

      /* No fetch support: let the browser do the normal POST */
      if (typeof window.fetch !== 'function') return;

      event.preventDefault();

      var payload = {};
      new FormData(form).forEach(function (value, key) {
        payload[key] = typeof value === 'string' ? value : String(value);
      });
      payload._page = window.location.href;

      var originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      fetch(form.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().catch(function () { return { ok: response.ok }; });
        })
        .then(function (data) {
          if (data && data.ok) {
            showSuccess(true);
          } else {
            throw new Error('Submission was not accepted');
          }
        })
        .catch(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel;
          }
          if (errorBox) {
            errorBox.hidden = false;
            errorBox.textContent = 'Sorry, that did not send. Please try again in a moment.';
            errorBox.focus();
          }
        });
    });
  }
})();
