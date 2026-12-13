import { useMemo } from 'react';

import { useUiStore } from '../store/uiStore';

const FLAKES = 24;

export function Snowfall() {
  const snow = useUiStore((state) => state.snow);

  const flakes = useMemo(
    () =>
      Array.from({ length: FLAKES }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 7 + Math.random() * 6,
        size: 3 + Math.random() * 5,
      })),
    [],
  );

  if (!snow) {
    return null;
  }

  return (
    <div className="snow" aria-hidden="true" data-testid="snowfall">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snow__flake"
          style={{
            left: `${flake.left}vw`,
            width: flake.size,
            height: flake.size,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
