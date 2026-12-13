import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import App from './App';
import { useAuthStore } from './store/authStore';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('маршрутизация', () => {
  it('без входа закрытый маршрут возвращает на форму', () => {
    renderAt('/app');

    expect(screen.getByRole('heading', { name: 'Вход в аккаунт' })).toBeInTheDocument();
  });

  it('с пользователем закрытый маршрут показывает кабинет', () => {
    useAuthStore.setState({
      user: { login: 'student', displayName: 'Студент', loginAt: '2026-01-01T10:00:00.000Z' },
      lastLogin: 'student',
    });

    renderAt('/app');

    expect(screen.getByRole('heading', { name: 'Добро пожаловать, Студент!' })).toBeInTheDocument();
  });

  it('неизвестный адрес отдаёт страницу 404', () => {
    renderAt('/no-such-page');

    expect(screen.getByText('404')).toBeInTheDocument();
  });

  it('внутренняя ссылка открывает несуществующий адрес как 404', async () => {
    const user = userEvent.setup();
    useAuthStore.setState({
      user: { login: 'student', displayName: 'Студент', loginAt: '2026-01-01T10:00:00.000Z' },
    });

    renderAt('/app');
    await user.click(screen.getByRole('link', { name: 'Проверить 404' }));

    expect(screen.getByText('404')).toBeInTheDocument();
  });

  it('со входом адрес входа перебрасывает в кабинет', () => {
    useAuthStore.setState({
      user: { login: 'student', displayName: 'Студент', loginAt: '2026-01-01T10:00:00.000Z' },
    });

    renderAt('/');

    expect(screen.getByRole('heading', { name: 'Добро пожаловать, Студент!' })).toBeInTheDocument();
  });

  it('кнопка «Выйти» завершает сессию и возвращает на форму', async () => {
    const user = userEvent.setup();
    useAuthStore.setState({
      user: { login: 'student', displayName: 'Студент', loginAt: '2026-01-01T10:00:00.000Z' },
    });

    renderAt('/app');
    await user.click(screen.getByRole('button', { name: 'Выйти' }));

    expect(useAuthStore.getState().user).toBeNull();
    expect(screen.getByRole('heading', { name: 'Вход в аккаунт' })).toBeInTheDocument();
  });
});
