import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { ApiError, socialSignInRequest } from '../../api/auth';
import type { SocialProvider } from '../../api/auth';
import { Button } from '../../components/Button';
import { Checkbox } from '../../components/Checkbox';
import { SocialRow } from '../../components/SocialRow';
import { StatusMessage } from '../../components/StatusMessage';
import { TextField } from '../../components/TextField';
import { validateLogin, validatePassword } from '../../lib/validation';
import { useAuthStore } from '../../store/authStore';

interface FieldErrors {
  login: string;
  password: string;
}

const NO_ERRORS: FieldErrors = { login: '', password: '' };

export function LoginForm() {
  const navigate = useNavigate();

  const signIn = useAuthStore((state) => state.signIn);
  const status = useAuthStore((state) => state.status);
  const serverError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);
  const lastLogin = useAuthStore((state) => state.lastLogin);
  const remember = useAuthStore((state) => state.remember);
  const setRemember = useAuthStore((state) => state.setRemember);

  const [login, setLogin] = useState(lastLogin ?? '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<FieldErrors>(NO_ERRORS);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const pending = status === 'pending';

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    clearError();
    setNotice(null);

    const loginText = validateLogin(login);
    const passwordText = validatePassword(password);
    setErrors({ login: loginText, password: passwordText });

    if (loginText || passwordText) {
      return;
    }

    const ok = await signIn(login.trim(), password);

    if (ok) {
      await navigate('/app', { replace: true });
    }
  }

  async function handleSocial(provider: SocialProvider): Promise<void> {
    setNotice(null);

    try {
      await socialSignInRequest(provider);
    } catch (error) {
      setNotice(error instanceof ApiError ? error.message : 'Сервис недоступен');
    }
  }

  const remembered =
    lastLogin && !serverError && !notice ? `Мы запомнили ваш логин: ${lastLogin}.` : null;

  const message = serverError ?? notice ?? remembered;
  const tone = serverError ? 'error' : 'info';

  return (
    <form
      className="login"
      noValidate
      onSubmit={(event) => {
        void handleSubmit(event);
      }}
    >
      <SocialRow
        disabled={pending}
        onPick={(provider) => {
          void handleSocial(provider);
        }}
      />

      <p className="login__divider">
        <span>или по логину</span>
      </p>

      <TextField
        id="login"
        label="Логин или e-mail"
        value={login}
        autoComplete="username"
        placeholder="student"
        hint="Латинские буквы, цифры и символы . _ -"
        error={errors.login}
        onChange={(value) => {
          setLogin(value);
          setErrors((previous) => ({ ...previous, login: '' }));
        }}
        onBlur={() => {
          setErrors((previous) => ({
            ...previous,
            login: login.trim() ? validateLogin(login) : '',
          }));
        }}
      />

      <TextField
        id="password"
        label="Пароль"
        type={showPassword ? 'text' : 'password'}
        value={password}
        autoComplete="current-password"
        placeholder="Study2026"
        hint="Минимум 8 символов, буквы и хотя бы одна цифра"
        error={errors.password}
        onChange={(value) => {
          setPassword(value);
          setErrors((previous) => ({ ...previous, password: '' }));
        }}
        onBlur={() => {
          setErrors((previous) => ({
            ...previous,
            password: password ? validatePassword(password) : '',
          }));
        }}
        trailing={
          <button
            type="button"
            className="field__toggle"
            aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => {
              setShowPassword((value) => !value);
            }}
          >
            {showPassword ? 'Скрыть' : 'Показать'}
          </button>
        }
      />

      <Checkbox
        id="remember"
        label="Сохранять сессию"
        checked={remember}
        onChange={setRemember}
        hint={
          remember ? 'Сессия переживёт перезагрузку страницы' : 'Данные исчезнут после закрытия'
        }
      />

      <StatusMessage text={message} tone={tone} />

      <Button type="submit" loading={pending}>
        {pending ? 'Проверяем…' : 'Войти'}
      </Button>

      <p className="login__hint">
        Демо-пара: <code>student</code> / <code>Study2026</code>
      </p>
    </form>
  );
}
