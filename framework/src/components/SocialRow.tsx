import { PROVIDER_NAMES } from '../api/auth';
import type { SocialProvider } from '../api/auth';
import { Button } from './Button';

const PROVIDERS: SocialProvider[] = ['google', 'vk', 'github'];

interface SocialRowProps {
  onPick: (provider: SocialProvider) => void;
  disabled?: boolean;
}

export function SocialRow({ onPick, disabled = false }: SocialRowProps) {
  return (
    <div className="social">
      {PROVIDERS.map((provider) => (
        <Button
          key={provider}
          variant="social"
          disabled={disabled}
          ariaLabel={`Войти через ${PROVIDER_NAMES[provider]}`}
          onClick={() => {
            onPick(provider);
          }}
        >
          <span className="social__mark" aria-hidden="true">
            {PROVIDER_NAMES[provider].slice(0, 1)}
          </span>
          {PROVIDER_NAMES[provider]}
        </Button>
      ))}
    </div>
  );
}
