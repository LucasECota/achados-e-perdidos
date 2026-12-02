export default function Loading({ label = 'Carregando...' }) {
  return <p role="status" className="py-8 text-center text-slate-600">{label}</p>;
}
