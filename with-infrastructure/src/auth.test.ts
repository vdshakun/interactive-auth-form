import { beforeEach, describe, expect, it } from 'vitest';

import {
  isCredentialsValid,
  KEY_SESSION,
  lastLoginMessage,
  maskPassword,
  MIN_LOGIN_LENGTH,
  MIN_PASSWORD_LENGTH,
  providerMessage,
  readJSON,
  restoreMessage,
  VALID_CREDENTIALS,
  validateLogin,
  validatePassword,
  welcomeMessage,
} from './auth';
import type { Credentials } from './auth';

/* =========================================================
   Валидация логина
   ========================================================= */

describe('validateLogin', () => {
  it('пропускает пустую строку как ошибку «Введите логин или e-mail»', () => {
    expect(validateLogin('')).toBe('Введите логин или e-mail');
  });

  it('считает строку из пробелов пустой', () => {
    expect(validateLogin('   ')).toBe('Введите логин или e-mail');
  });

  it('принимает корректный логин и возвращает пустую строку', () => {
    expect(validateLogin('student')).toBe('');
  });

  it('не обрезает пробелы внутри логина, но отбрасывает по краям', () => {
    expect(validateLogin('  student  ')).toBe('');
  });

  it('отклоняет логин короче минимальной длины', () => {
    const short = 'ab';

    expect(short.length).toBeLessThan(MIN_LOGIN_LENGTH);
    expect(validateLogin(short)).toBe(`Логин короче ${MIN_LOGIN_LENGTH} символов`);
  });

  it('принимает логин ровно минимальной длины', () => {
    expect(validateLogin('a'.repeat(MIN_LOGIN_LENGTH))).toBe('');
  });

  it('отклоняет логин с недопустимыми символами', () => {
    expect(validateLogin('stu dent')).toBe('В логине допустимы буквы, цифры и символы . _ -');
  });

  it('разрешает точку, подчёркивание и дефис', () => {
    expect(validateLogin('stu.dent_1-x')).toBe('');
  });

  it('принимает корректный e-mail', () => {
    expect(validateLogin('student@example.com')).toBe('');
  });

  it('отклоняет строку с @, которая не похожа на e-mail', () => {
    expect(validateLogin('student@')).toBe('Похоже, это не e-mail. Проверьте адрес');
    expect(validateLogin('student@example')).toBe('Похоже, это не e-mail. Проверьте адрес');
  });

  it('отклоняет e-mail с пробелом внутри', () => {
    expect(validateLogin('stu dent@example.com')).toBe('Похоже, это не e-mail. Проверьте адрес');
  });
});

/* =========================================================
   Валидация пароля
   ========================================================= */

describe('validatePassword', () => {
  it('требует непустой пароль', () => {
    expect(validatePassword('')).toBe('Введите пароль');
  });

  it('отклоняет пароль короче минимальной длины', () => {
    const short = 'a1';

    expect(short.length).toBeLessThan(MIN_PASSWORD_LENGTH);
    expect(validatePassword(short)).toBe(`Пароль короче ${MIN_PASSWORD_LENGTH} символов`);
  });

  it('принимает пароль ровно минимальной длины', () => {
    expect(validatePassword('abcdefg1')).toBe('');
  });

  it('отклоняет пароль без цифр', () => {
    expect(validatePassword('abcdefgh')).toBe('Пароль должен содержать буквы и хотя бы одну цифру');
  });

  it('отклоняет пароль без букв', () => {
    expect(validatePassword('12345678')).toBe('Пароль должен содержать буквы и хотя бы одну цифру');
  });

  it('принимает пароль из демо-данных', () => {
    expect(validatePassword(VALID_CREDENTIALS.password)).toBe('');
  });
});

/* =========================================================
   Проверка пары логин-пароль
   ========================================================= */

describe('isCredentialsValid', () => {
  it('принимает демо-пару', () => {
    expect(isCredentialsValid('student', 'Study2026')).toBe(true);
  });

  it('отклоняет верный логин с неверным паролем', () => {
    expect(isCredentialsValid('student', 'study2026')).toBe(false);
  });

  it('отклоняет верный пароль с неверным логином', () => {
    expect(isCredentialsValid('Student', 'Study2026')).toBe(false);
  });

  it('чувствителен к регистру в обоих полях', () => {
    expect(isCredentialsValid('STUDENT', 'STUDY2026')).toBe(false);
  });

  it('отклоняет пустые значения', () => {
    expect(isCredentialsValid('', '')).toBe(false);
  });
});

/* =========================================================
   Маскировка пароля и тексты сообщений
   ========================================================= */

describe('maskPassword', () => {
  it('возвращает столько же символов, сколько в пароле', () => {
    expect(maskPassword('Study2026')).toHaveLength('Study2026'.length);
    expect(maskPassword(VALID_CREDENTIALS.password)).toHaveLength(
      VALID_CREDENTIALS.password.length,
    );
  });

  it('не содержит исходных символов пароля', () => {
    const masked = maskPassword('Study2026');

    expect(masked).not.toContain('S');
    expect(masked).not.toContain('2');
  });

  it('возвращает пустую строку для пустого пароля', () => {
    expect(maskPassword('')).toBe('');
  });
});

describe('тексты сообщений', () => {
  it('подставляет логин в приветствие', () => {
    expect(welcomeMessage('student')).toBe('Добро пожаловать, student! Вы вошли в аккаунт.');
  });

  it('в сообщении о возвращении пароль замаскирован', () => {
    const credentials: Credentials = { login: 'student', password: 'Study2026' };
    const text = restoreMessage(credentials);

    expect(text).toContain('С возвращением, student!');
    expect(text).toContain(maskPassword('Study2026'));
    expect(text).not.toContain('Study2026');
  });

  it('вспоминает сохранённый логин по имени', () => {
    expect(lastLoginMessage('student')).toBe('Мы запомнили ваш логин: student. Введите пароль.');
  });

  it('называет соцсеть по её ключу', () => {
    expect(providerMessage('google')).toContain('Вход через Google');
    expect(providerMessage('github')).toContain('Вход через GitHub');
  });

  it('подставляет заглушку, если ключ соцсети неизвестен', () => {
    expect(providerMessage(undefined)).toContain('Вход через соцсети');
  });
});

/* =========================================================
   Чтение из хранилища
   ========================================================= */

describe('readJSON', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('возвращает null, если ключа нет', () => {
    expect(readJSON<Credentials>(sessionStorage, KEY_SESSION)).toBeNull();
  });

  it('разбирает сохранённый объект', () => {
    const credentials: Credentials = { login: 'student', password: 'Study2026' };

    sessionStorage.setItem(KEY_SESSION, JSON.stringify(credentials));

    expect(readJSON<Credentials>(sessionStorage, KEY_SESSION)).toEqual(credentials);
  });

  it('возвращает null вместо падения на битом JSON', () => {
    sessionStorage.setItem(KEY_SESSION, '{не json');

    expect(readJSON<Credentials>(sessionStorage, KEY_SESSION)).toBeNull();
  });

  it('работает с localStorage так же, как с sessionStorage', () => {
    localStorage.setItem('auth:lastLogin', JSON.stringify('student'));

    expect(readJSON<string>(localStorage, 'auth:lastLogin')).toBe('student');
  });

  // Приложение хранит логин «сырой» строкой и читает его через getItem.
  // readJSON такой формат не понимает — тест фиксирует это поведение.
  it('возвращает null для строки, сохранённой без JSON-кавычек', () => {
    localStorage.setItem('auth:lastLogin', 'student');

    expect(readJSON<string>(localStorage, 'auth:lastLogin')).toBeNull();
    expect(localStorage.getItem('auth:lastLogin')).toBe('student');
  });
});
