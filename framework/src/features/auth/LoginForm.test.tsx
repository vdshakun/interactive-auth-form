import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { useAuthStore } from '../../store/authStore';
import { LoginForm } from './LoginForm';

function renderForm() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<LoginForm />} />
        <Route path="/app" element={<p>страница кабинета</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginForm', () => {
  it('показывает ошибки валидации и не обращается к API', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Логин или e-mail'), 'ab');
    await user.type(screen.getByLabelText('Пароль'), 'qwerty');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(await screen.findByText('Логин короче 3 символов')).toBeInTheDocument();
    expect(screen.getByText('Пароль короче 8 символов')).toBeInTheDocument();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('успешный вход переводит на страницу кабинета', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Логин или e-mail'), 'student');
    await user.type(screen.getByLabelText('Пароль'), 'Study2026');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(await screen.findByText('страница кабинета')).toBeInTheDocument();
    expect(useAuthStore.getState().user?.login).toBe('student');
  });

  it('неверная пара показывает ответ сервера', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Логин или e-mail'), 'student');
    await user.type(screen.getByLabelText('Пароль'), 'Wrong2026');
    await user.click(screen.getByRole('button', { name: 'Войти' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Неверный логин или пароль');
    expect(screen.queryByText('страница кабинета')).not.toBeInTheDocument();
  });

  it('переключатель показывает и снова скрывает пароль', async () => {
    const user = userEvent.setup();
    renderForm();

    const field = screen.getByLabelText('Пароль');
    expect(field).toHaveAttribute('type', 'password');

    await user.click(screen.getByRole('button', { name: 'Показать пароль' }));
    expect(field).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Скрыть пароль' }));
    expect(field).toHaveAttribute('type', 'password');
  });

  it('кнопки соцсетей сообщают, что провайдер не подключён', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: 'Войти через VK' }));

    expect(await screen.findByText(/Вход через VK не реализован/)).toBeInTheDocument();
  });

  it('ошибка поля исчезает, как только начинается ввод', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText('Логин или e-mail'), 'ab');
    await user.tab();

    expect(await screen.findByText('Логин короче 3 символов')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Логин или e-mail'), 'c');

    expect(screen.queryByText('Логин короче 3 символов')).not.toBeInTheDocument();
  });
});
