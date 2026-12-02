import { useId } from 'react';

/** Campo com label associado e mensagem de erro anunciada por leitores de tela. */
export default function FormField({ label, error, as: Component = 'input', hint, children, ...props }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-xs text-neutral-600">{hint}</p>}
      <Component
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className="rounded border border-neutral-400 bg-white px-3 py-2 aria-invalid:border-red-600"
        {...props}
      >
        {children}
      </Component>
      {error && <p id={`${id}-error`} className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
