import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TextField } from './TextField';

describe('TextField', () => {
  it('связывает подпись с полем', () => {
    render(<TextField id="login" label="Логин" value="" onChange={vi.fn()} />);

    expect(screen.getByLabelText('Логин')).toBeInTheDocument();
  });

  it('показывает подсказку', () => {
    render(
      <TextField id="login" label="Логин" value="" onChange={vi.fn()} hint="Поле подсказки" />,
    );

    expect(screen.getByText('Поле подсказки')).toBeInTheDocument();
  });

  it('показывает ошибку и помечает поле как невалидное', () => {
    render(
      <TextField
        id="login"
        label="Логин"
        value="ab"
        onChange={vi.fn()}
        error="Логин короче 3 символов"
        hint="Подсказка"
      />,
    );

    const input = screen.getByLabelText('Логин');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Логин короче 3 символов');
    // подсказка и ошибка обе привязаны через aria-describedby
    expect(input.getAttribute('aria-describedby')).toContain('login-hint');
    expect(input.getAttribute('aria-describedby')).toContain('login-error');
  });

  it('передаёт введённое значение наружу', async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<TextField id="login" label="Логин" value="" onChange={handleChange} />);
    await user.type(screen.getByLabelText('Логин'), 'stu');

    expect(handleChange).toHaveBeenCalledTimes(3);
    expect(handleChange).toHaveBeenLastCalledWith('u');
  });

  it('выводит дополнительный элемент справа', () => {
    render(
      <TextField
        id="password"
        label="Пароль"
        type="password"
        value=""
        onChange={vi.fn()}
        trailing={<button type="button">Показать</button>}
      />,
    );

    expect(screen.getByRole('button', { name: 'Показать' })).toBeInTheDocument();
    expect(screen.getByLabelText('Пароль')).toHaveAttribute('type', 'password');
  });
});
