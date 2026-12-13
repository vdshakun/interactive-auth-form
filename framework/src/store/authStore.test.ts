import { describe, expect, it } from 'vitest';

import { useAuthStore } from './authStore';

describe('authStore', () => {
  it('стартует без пользователя', () => {
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().error).toBeNull();
  });

  it('успешный вход записывает пользователя и запоминает логин', async () => {
    const ok = await useAuthStore.getState().signIn('student', 'Study2026');

    expect(ok).toBe(true);
    expect(useAuthStore.getState().user?.login).toBe('student');
    expect(useAuthStore.getState().lastLogin).toBe('student');
    expect(useAuthStore.getState().error).toBeNull();
    expect(useAuthStore.getState().status).toBe('idle');
  });

  it('неверная пара выставляет ошибку и не создаёт пользователя', async () => {
    const ok = await useAuthStore.getState().signIn('student', 'Wrong2026');

    expect(ok).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().error).toBe('Неверный логин или пароль');
  });

  it('выход очищает пользователя, но оставляет запомненный логин', async () => {
    await useAuthStore.getState().signIn('student', 'Study2026');
    useAuthStore.getState().signOut();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().lastLogin).toBe('student');
  });

  it('без «запомнить» сессия не уходит в localStorage', async () => {
    useAuthStore.getState().setRemember(false);
    await useAuthStore.getState().signIn('student', 'Study2026');

    const raw = localStorage.getItem('auth:framework') ?? '';

    expect(raw).toContain('lastLogin');
    expect(raw).not.toContain('"user":{');
  });

  it('с «запомнить» сессия сохраняется', async () => {
    useAuthStore.getState().setRemember(true);
    await useAuthStore.getState().signIn('student', 'Study2026');

    expect(localStorage.getItem('auth:framework')).toContain('"user"');
  });
});
