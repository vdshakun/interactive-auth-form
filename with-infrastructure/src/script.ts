'use strict';

/* =========================================================
   Сквозной проект: интерактивная форма авторизации
   Этап 4 — TypeScript + сборка + линтер + тесты
   ========================================================= */

import {
  isCredentialsValid,
  KEY_LAST_LOGIN,
  KEY_REMEMBER,
  KEY_SESSION,
  lastLoginMessage,
  providerMessage,
  readJSON,
  restoreMessage,
  validateLogin,
  validatePassword,
  welcomeMessage,
} from './auth';
import type { Credentials, SocialProvider } from './auth';

/* ---------- 1. То, что нужно только представлению ---------- */

// Вид сообщения под формой
type MessageType = 'info' | 'error' | 'success';

const CONFETTI_COLORS = ['#6c5ce7', '#00cec9', '#ff6b6b', '#ffd93d', '#ffffff'] as const;

/* ---------- 2. Элементы страницы ---------- */

// querySelector возвращает Element | null, поэтому проверяем наличие сразу,
// а заодно сообщаем TypeScript конкретный тип элемента
function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Не найден элемент: ${selector}`);
  }

  return element;
}

const form = getElement<HTMLFormElement>('.login__form');
const loginInput = getElement<HTMLInputElement>('#login');
const passwordInput = getElement<HTMLInputElement>('#password');
const rememberBox = getElement<HTMLInputElement>('#remember');
const loginError = getElement<HTMLParagraphElement>('#login-error');
const passwordError = getElement<HTMLParagraphElement>('#password-error');
const message = getElement<HTMLParagraphElement>('#form-message');
const submitBtn = getElement<HTMLButtonElement>('.login__submit');
const toggleBtn = getElement<HTMLButtonElement>('#toggle-password');

const socialButtons = document.querySelectorAll<HTMLButtonElement>('.social__btn');

/* ---------- 3. Вывод сообщений ---------- */

// Текст ошибки под конкретным полем + анимация «дрожания»
function showError(input: HTMLInputElement, errorBox: HTMLElement, text: string): void {
  errorBox.textContent = text;

  if (text) {
    input.classList.remove('field__input--error');
    input.getBoundingClientRect(); // принудительный пересчёт стилей
    input.classList.add('field__input--error');
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.classList.remove('field__input--error');
    input.removeAttribute('aria-invalid');
  }
}

// Только «дрожание» без текста — когда ошибка общая
function shakeInput(input: HTMLInputElement): void {
  input.classList.remove('field__input--error');
  input.getBoundingClientRect();
  input.classList.add('field__input--error');
  input.setAttribute('aria-invalid', 'true');
}

// Общее сообщение под формой
function showMessage(text: string, type: MessageType = 'info'): void {
  message.textContent = text;
  message.classList.remove('is-error', 'is-success');

  if (type === 'error') {
    message.classList.add('is-error');
  }
  if (type === 'success') {
    message.classList.add('is-success');
  }
}

/* ---------- 4. Хранение данных ---------- */

// sessionStorage хранит пару логин-пароль, localStorage — только логин
function saveData(login: string, password: string, remember: boolean): void {
  try {
    sessionStorage.setItem(KEY_SESSION, JSON.stringify({ login, password }));
    localStorage.setItem(KEY_LAST_LOGIN, login);

    if (remember) {
      localStorage.setItem(KEY_REMEMBER, '1');
    } else {
      localStorage.removeItem(KEY_REMEMBER);
    }
  } catch {
    showMessage('Браузер не разрешил сохранить данные', 'error');
  }
}

// Подставляем сохранённые данные при загрузке страницы
function restoreData(): void {
  const session = readJSON<Credentials>(sessionStorage, KEY_SESSION);

  if (session) {
    loginInput.value = session.login;
    passwordInput.value = session.password;
    rememberBox.checked = localStorage.getItem(KEY_REMEMBER) === '1';
    showMessage(restoreMessage(session), 'success');
    return;
  }

  const savedLogin = localStorage.getItem(KEY_LAST_LOGIN);

  if (savedLogin) {
    loginInput.value = savedLogin;
    showMessage(lastLoginMessage(savedLogin));
  }
}

/* ---------- 5. Состояние кнопки ---------- */

function startLoading(): void {
  submitBtn.classList.add('login__submit--loading');
  submitBtn.disabled = true;
}

function stopLoading(): void {
  submitBtn.classList.remove('login__submit--loading');
  submitBtn.disabled = false;
}

/* ---------- 6. Конфетти ---------- */

function startConfetti(count = 30): void {
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)] ?? '#ffffff';

    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.backgroundColor = color;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.animationDuration = `${2.4 + Math.random() * 1.6}s`;
    document.body.append(piece);

    setTimeout(() => {
      piece.remove();
    }, 4500);
  }
}

/* ---------- 7. Отправка формы ---------- */

function handleSubmit(event: Event): void {
  event.preventDefault();

  const login = loginInput.value.trim();
  const password = passwordInput.value;

  const loginText = validateLogin(login);
  const passwordText = validatePassword(password);

  showError(loginInput, loginError, loginText);
  showError(passwordInput, passwordError, passwordText);

  if (loginText) {
    loginInput.focus();
    return;
  }
  if (passwordText) {
    passwordInput.focus();
    return;
  }

  startLoading();

  // имитация запроса к серверу
  setTimeout(() => {
    stopLoading();

    if (isCredentialsValid(login, password)) {
      saveData(login, password, rememberBox.checked);
      showMessage(welcomeMessage(login), 'success');
      startConfetti(50);
      return;
    }

    showMessage('Неверный логин или пароль. Подсказка — в README.', 'error');
    shakeInput(loginInput);
    shakeInput(passwordInput);
  }, 900);
}

/* ---------- 8. Обработчики событий ---------- */

form.addEventListener('submit', handleSubmit);

loginInput.addEventListener('input', () => {
  showError(loginInput, loginError, '');
});

loginInput.addEventListener('blur', () => {
  const text = loginInput.value.trim() ? validateLogin(loginInput.value) : '';
  showError(loginInput, loginError, text);
});

passwordInput.addEventListener('input', () => {
  showError(passwordInput, passwordError, '');
});

passwordInput.addEventListener('blur', (event: FocusEvent) => {
  // если фокус ушёл на кнопку «Показать пароль» — это не уход из формы
  if (event.relatedTarget === toggleBtn) {
    return;
  }

  const text = passwordInput.value ? validatePassword(passwordInput.value) : '';
  showError(passwordInput, passwordError, text);
});

rememberBox.addEventListener('change', () => {
  if (rememberBox.checked) {
    showMessage('Логин останется в браузере после закрытия вкладки');
  } else {
    showMessage('Данные исчезнут, как только вы закроете вкладку');
  }
});

/* Кнопка «Показать пароль»: меняем тип поля и обратно.
   mousedown + preventDefault не дают фокусу уйти из поля при клике. */
toggleBtn.addEventListener('mousedown', (event: MouseEvent) => {
  event.preventDefault();
});

toggleBtn.addEventListener('click', () => {
  const hidden = passwordInput.type === 'password';

  passwordInput.type = hidden ? 'text' : 'password';
  toggleBtn.textContent = hidden ? 'Скрыть' : 'Показать';
  toggleBtn.setAttribute('aria-label', hidden ? 'Скрыть пароль' : 'Показать пароль');

  const end = passwordInput.value.length;
  passwordInput.focus();
  passwordInput.setSelectionRange(end, end);
});

socialButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const provider = button.dataset['provider'] as SocialProvider | undefined;

    showMessage(providerMessage(provider));
  });
});

// пасхалка: слово snow на клавиатуре выключает и включает снегопад на фоне
let typedKeys = '';

document.addEventListener('keydown', (event: KeyboardEvent) => {
  typedKeys = (typedKeys + event.key.toLowerCase()).slice(-4);

  if (typedKeys !== 'snow') {
    return;
  }

  typedKeys = '';
  const snowOff = document.body.classList.toggle('snow-off');

  showMessage(snowOff ? 'Снегопад выключен ☀️' : 'Снегопад включён ❄️');
});

/* ---------- 9. Старт ---------- */

restoreData();

console.log(
  'Подсказка для проверяющего: student / Study2026. Пасхалка: наберите snow — снегопад выключится.',
);
