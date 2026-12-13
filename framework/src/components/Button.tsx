import type { ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'social';

interface ButtonProps {
  children: ReactNode;
  type?: 'button' | 'submit';
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
}

export function Button({
  children,
  type = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  onClick,
  ariaLabel,
  className = '',
}: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, loading ? 'btn--loading' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading ? true : undefined}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {loading ? <span className="btn__spinner" aria-hidden="true" /> : null}
      <span className="btn__label">{children}</span>
    </button>
  );
}
