'use strict';

/* =========================================================
   Сквозной проект: интерактивная форма авторизации
   Этап 3 — JavaScript
   ========================================================= */

/* ---------- 1. Константы ---------- */

// «База данных» учебного проекта: единственная верная пара логин-пароль
const VALID_CREDENTIALS = {
  login: 'student',
  password: 'Study2026',
};

const MIN_LOGIN_LENGTH = 3;
const MIN_PASSWORD_LENGTH = 8;

const LOGIN_RE = /^[A-Za-z0-9._-]+$/;                  // только буквы, цифры, . _ -
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;    // простенькая проверка e-mail
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).+$/;      // есть буквы и хотя бы одна цифра

const KEY_LAST_LOGIN = 'auth:lastLogin';
const KEY_SESSION = 'auth:session';
const KEY_REMEMBER = 'auth:remember';

/* ---------- 2. Элементы страницы ---------- */

const form = document.querySelector('.login__form');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const rememberBox = document.querySelector('#remember');
const loginError = document.querySelector('#login-error');
const passwordError = document.querySelector('#password-error');
const message = document.querySelector('#form-message');
const submitBtn = document.querySelector('.login__submit');
const toggleBtn = document.querySelector('#toggle-password');

/* ---------- 3. Валидация ---------- */

// Возвращает текст ошибки или пустую строку, если всё верно
function validateLogin(value) {
  const login = value.trim();

  if (!login) {
    return 'Введите логин или e-mail';
  }

  if (login.includes('@')) {
    return EMAIL_RE.test(login) ? '' : 'Похоже, это не e-mail. Проверьте адрес';
  }

  if (login.length < MIN_LOGIN_LENGTH) {
    return `Логин короче ${MIN_LOGIN_LENGTH} символов`;
  }

  if (!LOGIN_RE.test(login)) {
    return 'В логине допустимы буквы, цифры и символы . _ -';
  }

  return '';
}

function validatePassword(value) {
  if (!value) {
    return 'Введите пароль';
  }

  if (value.length < MIN_PASSWORD_LENGTH) {
    return `Пароль короче ${MIN_PASSWORD_LENGTH} символов`;
  }

  if (!PASSWORD_RE.test(value)) {
    return 'Пароль должен содержать буквы и хотя бы одну цифру';
  }

  return '';
}

/* ---------- 4. Вывод сообщений ---------- */

// Текст ошибки под конкретным полем + анимация «дрожания»
function showError(input, errorBox, text) {
  errorBox.textContent = text;

  if (text) {
    // снимаем класс и возвращаем обратно — так анимация запускается заново
    input.classList.remove('field__input--error');
    void input.offsetWidth; // принудительный пересчёт стилей
    input.classList.add('field__input--error');
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.classList.remove('field__input--error');
    input.removeAttribute('aria-invalid');
  }
}

// Только «дрожание» без текста — когда ошибка общая, а не по конкретному полю
function shakeInput(input) {
  input.classList.remove('field__input--error');
  void input.offsetWidth;
  input.classList.add('field__input--error');
  input.setAttribute('aria-invalid', 'true');
}

// Общее сообщение под формой: 'info' | 'error' | 'success'
function showMessage(text, type = 'info') {
  message.textContent = text;
  message.classList.remove('is-error', 'is-success');

  if (type === 'error') {
    message.classList.add('is-error');
  }
  if (type === 'success') {
    message.classList.add('is-success');
  }
}

/* ---------- 5. Хранение данных ---------- */

// sessionStorage хранит пару логин-пароль, localStorage — только логин
function saveData(login, password, remember) {
  try {
    sessionStorage.setItem(KEY_SESSION, JSON.stringify({ login, password }));
    localStorage.setItem(KEY_LAST_LOGIN, login);

    if (remember) {
      localStorage.setItem(KEY_REMEMBER, '1');
    } else {
      localStorage.removeItem(KEY_REMEMBER);
    }
  } catch (error) {
    showMessage('Браузер не разрешил сохранить данные', 'error');
  }
}

function readJSON(storage, key) {
  try {
    return JSON.parse(storage.getItem(key));
  } catch (error) {
    return null;
  }
}

// Подставляем сохранённые данные при загрузке страницы
function restoreData() {
  const session = readJSON(sessionStorage, KEY_SESSION);

  if (session) {
    loginInput.value = session.login;
    passwordInput.value = session.password;
    rememberBox.checked = localStorage.getItem(KEY_REMEMBER) === '1';
    showMessage(
      `С возвращением, ${session.login}! Пароль: ${'•'.repeat(session.password.length)}`,
      'success'
    );
    return;
  }

  const savedLogin = localStorage.getItem(KEY_LAST_LOGIN);

  if (savedLogin) {
    loginInput.value = savedLogin;
    showMessage(`Мы запомнили ваш логин: ${savedLogin}. Введите пароль.`);
  }
}

/* ---------- 6. Состояние кнопки ---------- */

function startLoading() {
  submitBtn.classList.add('login__submit--loading');
  submitBtn.disabled = true;
}

function stopLoading() {
  submitBtn.classList.remove('login__submit--loading');
  submitBtn.disabled = false;
}

/* ---------- 7. Конфетти (доп. баллы) ---------- */

function startConfetti(count = 30) {
  const colors = ['#6c5ce7', '#00cec9', '#ff6b6b', '#ffd93d', '#ffffff'];

  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.animationDuration = `${2.4 + Math.random() * 1.6}s`;
    document.body.append(piece);

    setTimeout(() => piece.remove(), 4500);
  }
}

/* ---------- 8. Отправка формы ---------- */

function handleSubmit(event) {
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

    if (login === VALID_CREDENTIALS.login && password === VALID_CREDENTIALS.password) {
      saveData(login, password, rememberBox.checked);
      showMessage(`Добро пожаловать, ${login}! Вы вошли в аккаунт.`, 'success');
      startConfetti(50);
      return;
    }

    showMessage('Неверный логин или пароль. Подсказка — в README.', 'error');
    shakeInput(loginInput);
    shakeInput(passwordInput);
  }, 900);
}

/* ---------- 9. Обработчики событий ---------- */

form.addEventListener('submit', handleSubmit);

loginInput.addEventListener('input', () => showError(loginInput, loginError, ''));

loginInput.addEventListener('blur', () => {
  const text = loginInput.value.trim() ? validateLogin(loginInput.value) : '';
  showError(loginInput, loginError, text);
});

passwordInput.addEventListener('input', () => showError(passwordInput, passwordError, ''));

passwordInput.addEventListener('blur', (event) => {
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
   mousedown + preventDefault не дают фокусу уйти из поля при клике,
   иначе срабатывает валидация на blur и вместо открытого пароля
   человек видит красную ошибку. */
toggleBtn.addEventListener('mousedown', (event) => event.preventDefault());

toggleBtn.addEventListener('click', () => {
  const hidden = passwordInput.type === 'password';

  passwordInput.type = hidden ? 'text' : 'password';
  toggleBtn.textContent = hidden ? 'Скрыть' : 'Показать';
  toggleBtn.setAttribute('aria-label', hidden ? 'Скрыть пароль' : 'Показать пароль');

  // после смены type каретка прыгает в начало — возвращаем её в конец
  const end = passwordInput.value.length;
  passwordInput.focus();
  passwordInput.setSelectionRange(end, end);
});

document.querySelectorAll('.social__btn').forEach((button) => {
  button.addEventListener('click', () => {
    const provider = button.querySelector('.social__label').textContent;
    showMessage(`Вход через ${provider} в учебном проекте не подключён 🙂`);
  });
});

// пасхалка: слово snow на клавиатуре выключает и включает снегопад на фоне
let typedKeys = '';

document.addEventListener('keydown', (event) => {
  typedKeys = (typedKeys + event.key.toLowerCase()).slice(-4);

  if (typedKeys !== 'snow') {
    return;
  }

  typedKeys = '';
  const snowOff = document.body.classList.toggle('snow-off');

  showMessage(snowOff ? 'Снегопад выключен ☀️' : 'Снегопад включён ❄️');
});

/* ---------- 10. Старт ---------- */

restoreData();

console.log('Подсказка для проверяющего: student / Study2026. Пасхалка: наберите snow — снегопад выключится.');
