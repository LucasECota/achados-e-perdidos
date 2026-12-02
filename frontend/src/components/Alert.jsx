const styles = {
  error: 'border-red-300 bg-red-50 text-red-800',
  success: 'border-green-300 bg-green-50 text-green-800',
  info: 'border-ufop-200 bg-ufop-50 text-ufop-800',
};

export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded border px-4 py-3 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}
