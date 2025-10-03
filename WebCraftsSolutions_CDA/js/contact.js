document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const popup = document.querySelector('.success-popup');
  const closePopupBtn = document.querySelector('.close-popup-btn');

  const showError = (elId, message) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = message;
    el.classList.add('active');
    el.setAttribute('aria-live', 'assertive');
  };
  const clearError = (elId) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = '';
    el.classList.remove('active');
    el.removeAttribute('aria-live');
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const validate = () => {
    let ok = true;
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    if (name.length < 2) { showError('name-error', 'Le nom est requis (min 2 caractères).'); ok = false; } else clearError('name-error');
    if (!isEmail(email)) { showError('email-error', 'Email invalide.'); ok = false; } else clearError('email-error');
    if (message.length < 5) { showError('message-error', 'Le message est trop court.'); ok = false; } else clearError('message-error');

    return ok;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {

      if (nameInput.value.trim().length < 2) nameInput.focus();
      else if (!isEmail(emailInput.value.trim())) emailInput.focus();
      else if (messageInput.value.trim().length < 5) messageInput.focus();
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn && (submitBtn.disabled = true);
    setTimeout(() => {
      form.reset();
      popup.classList.add('active');
      popup.setAttribute('aria-live', 'polite');
      closePopupBtn && closePopupBtn.focus();
      submitBtn && (submitBtn.disabled = false);
    }, 700);
  });


  closePopupBtn && closePopupBtn.addEventListener('click', () => {
    popup.classList.remove('active');
    popup.removeAttribute('aria-live');
    form.querySelector('button[type="submit"]').focus();
  });

  document.addEventListener('keydown', (e) => {
    if (popup.classList.contains('active') && e.key === 'Escape') {
      popup.classList.remove('active');
      popup.removeAttribute('aria-live');
      form.querySelector('button[type="submit"]').focus();
    }
  });


  nameInput && nameInput.addEventListener('input', () => { if (nameInput.value.trim().length >= 2) clearError('name-error'); });
  emailInput && emailInput.addEventListener('input', () => { if (isEmail(emailInput.value.trim())) clearError('email-error'); });
  messageInput && messageInput.addEventListener('input', () => { if (messageInput.value.trim().length >= 5) clearError('message-error'); });
});
