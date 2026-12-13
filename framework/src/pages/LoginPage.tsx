import { Navigate } from 'react-router-dom';

import { Card } from '../components/Card';
import { LoginForm } from '../features/auth/LoginForm';
import { useAuthStore } from '../store/authStore';

export function LoginPage() {
  const user = useAuthStore((state) => state.user);

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <Card>
      <h1 className="page__title">Вход в аккаунт</h1>
      <p className="page__lead">Третья версия формы — на React: компоненты, Zustand, роутинг.</p>
      <LoginForm />
    </Card>
  );
}
