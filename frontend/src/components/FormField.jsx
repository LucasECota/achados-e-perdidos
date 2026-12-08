import { useId, useState } from 'react';

function EyeIcon({ crossed }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M4 4l16 16" />}
    </svg>
  );
}

/** Campo com label associado e mensagem de erro anunciada por leitores de tela. */
export default function FormField({ label, error, as: Component = 'input', hint, children, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = props.type === 'password';
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-xs text-neutral-600">{hint}</p>}
      <div className="relative flex flex-col">
        <Component
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`rounded border border-neutral-400 bg-white px-3 py-2 aria-invalid:border-red-600 ${isPassword ? 'pr-12' : ''}`}
          {...props}
          type={isPassword && visible ? 'text' : props.type}
        >
          {children}
        </Component>
        {isPassword && (
          // O rótulo diz o que o clique vai fazer; o ícone acompanha
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
            title={visible ? 'Ocultar senha' : 'Mostrar senha'}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded text-neutral-600 hover:text-ufop-700"
          >
            <EyeIcon crossed={visible} />
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
