import { describe, expect, it } from 'vitest';

import {
  MIN_LOGIN_LENGTH,
  MIN_PASSWORD_LENGTH,
  validateLogin,
  validatePassword,
} from './validation';

describe('validateLogin', () => {
  it('требует непустое значение', () => {
    expect(validateLogin('')).toBe('Введите логин или e-mail');
    expect(validateLogin('   ')).toBe('Введите логин или e-mail');
  });

  it('пропускает корректный логин', () => {
    expect(validateLogin('student')).toBe('');
    expect(validateLogin('  student  ')).toBe('');
  });

  it('отклоняет слишком короткий логин', () => {
    expect(validateLogin('ab')).toBe(`Логин короче ${MIN_LOGIN_LENGTH} символов`);
  });

  it('принимает логин ровно минимальной длины', () => {
    expect(validateLogin('a'.repeat(MIN_LOGIN_LENGTH))).toBe('');
  });

  it('отклоняет недопустимые символы', () => {
    expect(validateLogin('stu dent')).toBe('В логине допустимы буквы, цифры и символы . _ -');
  });

  it('принимает e-mail и отклоняет похожее на него', () => {
    expect(validateLogin('student@example.com')).toBe('');
    expect(validateLogin('student@')).toBe('Похоже, это не e-mail. Проверьте адрес');
  });
});

describe('validatePassword', () => {
  it('требует непустое значение', () => {
    expect(validatePassword('')).toBe('Введите пароль');
  });

  it('отклоняет короткий пароль', () => {
    expect(validatePassword('a1')).toBe(`Пароль короче ${MIN_PASSWORD_LENGTH} символов`);
  });

  it('требует и буквы, и цифры', () => {
    expect(validatePassword('abcdefgh')).toBe('Пароль должен содержать буквы и хотя бы одну цифру');
    expect(validatePassword('12345678')).toBe('Пароль должен содержать буквы и хотя бы одну цифру');
  });

  it('пропускает демо-пароль', () => {
    expect(validatePassword('Study2026')).toBe('');
  });
});
