/* Чистые функции: строки на входе, строки на выходе.
   Ни одного обращения к DOM — поэтому покрываются юнит-тестами. */

export const MIN_LOGIN_LENGTH = 3;
export const MIN_PASSWORD_LENGTH = 8;

const LOGIN_RE = /^[A-Za-z0-9._-]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PASSWORD_RE = /^(?=.*[A-Za-z])(?=.*\d).+$/;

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
