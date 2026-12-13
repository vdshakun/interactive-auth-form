import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Confetti } from '../components/Confetti';
import { Button } from '../components/Button';
import { useAuthStore } from '../store/authStore';

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const lastLogin = useAuthStore((state) => state.lastLogin);
  const [burst, setBurst] = useState(0);

  // Маршрут закрыт RequireAuth, поэтому user здесь всегда есть
  if (!user) {
    return null;
  }

  return (
    <>
      <Confetti key={burst} />

      <section className="panel">
        <h1 className="page__title">Добро пожаловать, {user.displayName}!</h1>
        <p className="page__lead">
          Это отдельный маршрут: сюда можно попасть только после входа. Обновите страницу — сессия
          восстановится из хранилища.
        </p>

        <dl className="facts">
          <div className="facts__row">
            <dt>Логин</dt>
            <dd>{user.login}</dd>
          </div>
          <div className="facts__row">
            <dt>Вход выполнен</dt>
            <dd>{new Date(user.loginAt).toLocaleString('ru-RU')}</dd>
          </div>
          <div className="facts__row">
            <dt>Запомненный логин</dt>
            <dd>{lastLogin ?? '—'}</dd>
          </div>
          <div className="facts__row">
            <dt>Пароль</dt>
            <dd>не сохраняется</dd>
          </div>
        </dl>

        <div className="panel__actions">
          <Button
            onClick={() => {
              setBurst((value) => value + 1);
            }}
          >
            Ещё конфетти
          </Button>

          <Button
            variant="ghost"
            onClick={() => {
              signOut();
              void navigate('/', { replace: true });
            }}
          >
            Выйти
          </Button>
        </div>

        <p className="panel__note">
          <Link to="/app/missing">Проверить 404</Link> — вложенный адрес, которого нет.
        </p>
      </section>
    </>
  );
}
