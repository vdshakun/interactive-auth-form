import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="panel panel--center">
      <p className="notfound__code">404</p>
      <h1 className="page__title">Такой страницы нет</h1>
      <p className="page__lead">Маршрут не найден. Возможно, адрес введён с опечаткой.</p>
      <Link className="link" to="/">
        Вернуться на страницу входа
      </Link>
    </section>
  );
}
