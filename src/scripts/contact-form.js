const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validators = {
  name: (value) => value.trim().length > 0,
  email: (value) => EMAIL_PATTERN.test(value.trim()),
  message: (value) => value.trim().length > 0,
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

  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const firstInvalid = fields.find((field) => !validateField(field));
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }
    // TASK 8: send the validated values to /api/contact here and show the
    // sending, success and error states. Until then nothing is sent.
  });
}
