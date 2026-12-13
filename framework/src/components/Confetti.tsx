import { useEffect, useMemo, useState } from 'react';

const COLORS = ['#6c5ce7', '#00cec9', '#ff6b6b', '#ffd93d', '#a29bfe'] as const;
const LIFETIME_MS = 4500;

export function Confetti({ pieces = 40 }: { pieces?: number }) {
  const [alive, setAlive] = useState(true);

  const items = useMemo(
    () =>
      Array.from({ length: pieces }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2.4 + Math.random() * 1.6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)] ?? '#ffffff',
      })),
    [pieces],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setAlive(false);
    }, LIFETIME_MS);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  if (!alive) {
    return null;
  }

  return (
    <div className="confetti" aria-hidden="true" data-testid="confetti">
      {items.map((item) => (
        <span
          key={item.id}
          className="confetti__piece"
          style={{
            left: `${item.left}vw`,
            backgroundColor: item.color,
            animationDelay: `${item.delay}s`,
            animationDuration: `${item.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
