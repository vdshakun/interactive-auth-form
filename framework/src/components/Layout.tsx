import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import { Snowfall } from './Snowfall';
import { ThemeToggle } from './ThemeToggle';

export function Layout() {
  const user = useAuthStore((state) => state.user);
  const theme = useUiStore((state) => state.theme);
  const toggleSnow = useUiStore((state) => state.toggleSnow);

  useEffect(() => {
    document.documentElement.dataset['theme'] = theme;
  }, [theme]);

  // Пасхалка: набранное на клавиатуре snow выключает и включает снегопад
  useEffect(() => {
    let typed = '';

    const handleKeyDown = (event: KeyboardEvent) => {
      typed = (typed + event.key.toLowerCase()).slice(-4);

      if (typed === 'snow') {
        typed = '';
        toggleSnow();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleSnow]);

  return (
    <div className="app">
      <Snowfall />

      <header className="app__header">
        <NavLink className="app__brand" to="/">
          Auth<span>Demo</span>
        </NavLink>

        <nav className="app__nav" aria-label="Основная навигация">
          <NavLink to="/" end>
            Вход
          </NavLink>
          {user ? <NavLink to="/app">Кабинет</NavLink> : null}
          <ThemeToggle />
        </nav>
      </header>

      <main className="app__main">
        <Outlet />
      </main>

      <footer className="app__footer">
        <p>Сквозной проект · этап 3 · React 19 + Vite + Zustand</p>
      </footer>
    </div>
  );
}
