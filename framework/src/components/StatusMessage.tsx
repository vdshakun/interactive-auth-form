export type Tone = 'info' | 'error' | 'success';

interface StatusMessageProps {
  text: string | null;
  tone?: Tone;
}

export function StatusMessage({ text, tone = 'info' }: StatusMessageProps) {
  if (!text) {
    return null;
  }

  return (
    <p className={`message message--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      {text}
    </p>
  );
}
