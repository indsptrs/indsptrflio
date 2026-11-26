const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validators = {
  name: (value) => {
    const length = value.trim().length;
    return length >= 1 && length <= 100;
  },
  email: (value) => {
    const trimmed = value.trim();
    return trimmed.length <= 200 && EMAIL_PATTERN.test(trimmed);
  },
  message: (value) => {
    const length = value.trim().length;
    return length >= 10 && length <= 2000;
  },
};

function setFieldError(field, hasError) {
  const errorElement = document.getElementById(`${field.id}-error`);
  field.setAttribute('aria-invalid', String(hasError));
  if (errorElement) errorElement.hidden = !hasError;
}

function validateField(field) {
  const isValid = validators[field.name](field.value);
  setFieldError(field, !isValid);
  return isValid;
}

export function init() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const fields = Object.keys(validators).map((name) => form.elements[name]);
  const submitButton = form.querySelector('[data-contact-submit]');
  const successBox = form.querySelector('[data-contact-success]');
  const errorBox = form.querySelector('[data-contact-error]');
  const errorText = form.querySelector('[data-contact-error-text]');
  const retryButton = form.querySelector('[data-contact-retry]');
  const idleLabel = submitButton?.textContent || '';
  const sendingLabel = submitButton?.dataset.sendingLabel || idleLabel;

  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    });
  });

  retryButton?.addEventListener('click', () => form.requestSubmit());

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const firstInvalid = fields.find((field) => !validateField(field));
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (successBox) successBox.hidden = true;
    if (errorBox) errorBox.hidden = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = sendingLabel;
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.elements.name.value.trim(),
          email: form.elements.email.value.trim(),
          interest: form.elements.interest?.value || '',
          message: form.elements.message.value.trim(),
          website: form.elements.website?.value || '',
        }),
      });
      const result = await response.json().catch(() => ({ ok: false }));

      if (response.ok && result.ok) {
        form.reset();
        fields.forEach((field) => setFieldError(field, false));
        if (successBox) {
          successBox.hidden = false;
          successBox.focus();
        }
      } else {
        const message =
          result.error === 'rate_limited' ? errorBox?.dataset.errorRateLimited : errorBox?.dataset.errorDefault;
        if (errorText && message) errorText.textContent = message;
        if (errorBox) errorBox.hidden = false;
      }
    } catch {
      if (errorText && errorBox?.dataset.errorDefault) errorText.textContent = errorBox.dataset.errorDefault;
      if (errorBox) errorBox.hidden = false;
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = idleLabel;
      }
    }
  });
}
