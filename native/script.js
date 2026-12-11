const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const showPasswordCheckbox = document.getElementById('show-password');
const statusEl = document.getElementById('status');
const submitButton = form.querySelector('.button');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`);
  errorEl.textContent = message;
  input.classList.toggle('field__input_invalid', Boolean(message));
}

function validateEmail() {
  const value = emailInput.value.trim();
  if (!value) return 'Введите email';
  if (!EMAIL_PATTERN.test(value)) return 'Похоже, email с опечаткой';
  return '';
}

function validatePassword() {
  const value = passwordInput.value;
  if (!value) return 'Введите пароль';
  if (value.length < 8) return 'Пароль короче 8 символов';
  return '';
}

// Проверяем поле, когда уходим из него
emailInput.addEventListener('blur', () => setFieldError(emailInput, validateEmail()));
passwordInput.addEventListener('blur', () => setFieldError(passwordInput, validatePassword()));

// Если ошибка уже показана, перепроверяем на ходу и гасим её
emailInput.addEventListener('input', () => {
  if (emailInput.classList.contains('field__input_invalid')) {
    setFieldError(emailInput, validateEmail());
  }
});

passwordInput.addEventListener('input', () => {
  if (passwordInput.classList.contains('field__input_invalid')) {
    setFieldError(passwordInput, validatePassword());
  }
});

// Показать / скрыть пароль
showPasswordCheckbox.addEventListener('change', () => {
  passwordInput.type = showPasswordCheckbox.checked ? 'text' : 'password';
});

// Отправка
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const emailError = validateEmail();
  const passwordError = validatePassword();
  setFieldError(emailInput, emailError);
  setFieldError(passwordInput, passwordError);

  if (emailError || passwordError) {
    statusEl.textContent = 'Проверьте поля формы';
    statusEl.className = 'auth__status auth__status_error';
    return;
  }

  // Сервера нет — имитируем запрос
  submitButton.disabled = true;
  statusEl.textContent = 'Отправляем…';
  statusEl.className = 'auth__status';

  setTimeout(() => {
    submitButton.disabled = false;
    statusEl.textContent = 'Готово! (запрос имитирован)';
    statusEl.className = 'auth__status auth__status_success';
    console.log('Отправлены данные:', { email: emailInput.value.trim() });
  }, 800);
});