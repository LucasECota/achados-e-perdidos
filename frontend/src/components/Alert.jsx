import { useEffect, useRef } from 'react';

const styles = {
  error: 'border-red-300 bg-red-50 text-red-800',
  success: 'border-green-300 bg-green-50 text-green-800',
  info: 'border-ufop-200 bg-ufop-50 text-ufop-800',
};

export default function Alert({ type = 'error', children }) {
  const ref = useRef(null);

  // A confirmação precisa ser vista, mesmo se a pessoa estava no fim da página
  useEffect(() => {
    if (type === 'success' && children) ref.current?.scrollIntoView?.({ block: 'nearest' });
  }, [type, children]);

  if (!children) return null;
  return (
    <div ref={ref} role={type === 'error' ? 'alert' : 'status'} className={`rounded border px-4 py-3 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}
