/* =========================================================
   Чистая логика формы авторизации.

   Здесь нет ни одного обращения к DOM: только строки на входе
   и строки на выходе. Именно поэтому модуль можно покрыть
   юнит-тестами — не поднимая браузер и не разбирая разметку.
   Всё, что связано с элементами страницы, осталось в script.ts.
   ========================================================= */

export interface Credentials {
  login: string;
  password: string;
}

export type SocialProvider = 'google' | 'vk' | 'github';

/* ---------- Демо-данные ---------- */

export const VALID_CREDENTIALS: Credentials = {
  login: 'student',
  password: 'Study2026',
};

/* ---------- Требования к полям ---------- */

export const MIN_LOGIN_LENGTH = 3;
export const MIN_PASSWORD_LENGTH = 8;

const LOGIN_RE = /^[A-Za-z0-9._-]+$/; // только буквы, цифры, . _ -
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/; // простенькая проверка e-mail
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).+$/; // есть буквы и хотя бы одна цифра

/* ---------- Ключи хранилища ---------- */

export const KEY_SESSION = 'auth:session';
export const KEY_LAST_LOGIN = 'auth:lastLogin';
export const KEY_REMEMBER = 'auth:remember';

/* ---------- Названия соцсетей ---------- */

export const PROVIDER_NAMES: Record<SocialProvider, string> = {
  google: 'Google',
  vk: 'VK',
  github: 'GitHub',
};

/* ---------- Валидация ---------- */

// Возвращает текст ошибки или пустую строку, если всё верно
export function validateLogin(value: string): string {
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

export function validatePassword(value: string): string {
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

/* ---------- Проверка пары ---------- */

export function isCredentialsValid(login: string, password: string): boolean {
  return login === VALID_CREDENTIALS.login && password === VALID_CREDENTIALS.password;
}

/* ---------- Тексты сообщений ---------- */

// Пароль не должен светиться на экране — заменяем каждый символ точкой
export function maskPassword(password: string): string {
  return '\u2022'.repeat(password.length);
}

export function welcomeMessage(login: string): string {
  return `Добро пожаловать, ${login}! Вы вошли в аккаунт.`;
}

export function restoreMessage(credentials: Credentials): string {
  return `С возвращением, ${credentials.login}! Пароль: ${maskPassword(credentials.password)}`;
}

export function lastLoginMessage(login: string): string {
  return `Мы запомнили ваш логин: ${login}. Введите пароль.`;
}

export function providerMessage(provider: SocialProvider | undefined): string {
  const name = provider ? PROVIDER_NAMES[provider] : 'соцсети';

  return `Вход через ${name} в учебном проекте не подключён 🙂`;
}

/* ---------- Чтение из хранилища ---------- */

// Битое или отсутствующее значение — не повод падать
export function readJSON<T>(storage: Storage, key: string): T | null {
  const raw = storage.getItem(key);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
