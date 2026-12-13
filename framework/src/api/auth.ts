/* =========================================================
   Заглушка несуществующего API.

   Эндпоинта /api/v1/auth/login в природе нет — здесь он
   имитируется: задержка, коды ответа, типизированные ошибки.
   Модуль полностью асинхронный, поэтому заменить его на
   настоящий fetch можно, не трогая ни один компонент.
   ========================================================= */

export type SocialProvider = 'google' | 'vk' | 'github';

export const PROVIDER_NAMES: Record<SocialProvider, string> = {
  google: 'Google',
  vk: 'VK',
  github: 'GitHub',
};

export interface SignInPayload {
  login: string;
  password: string;
}

export interface AuthResult {
  login: string;
  displayName: string;
  token: string;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const DEMO_ACCOUNT = { login: 'student', password: 'Study2026' } as const;

// В тестах задержка не нужна: проверяется логика, а не скорость сети
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 700;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function signInRequest(payload: SignInPayload): Promise<AuthResult> {
  await delay(LATENCY_MS);

  if (payload.login !== DEMO_ACCOUNT.login || payload.password !== DEMO_ACCOUNT.password) {
    throw new ApiError(401, 'Неверный логин или пароль');
  }

  return {
    login: payload.login,
    displayName: 'Студент',
    token: 'demo.jwt.token',
  };
}

export async function socialSignInRequest(provider: SocialProvider): Promise<never> {
  await delay(LATENCY_MS);

  throw new ApiError(501, `Вход через ${PROVIDER_NAMES[provider]} не реализован`);
}
