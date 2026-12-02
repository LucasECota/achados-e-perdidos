import { useState } from 'react';
import { itemsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import ItemGrid from '../components/ItemGrid.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';

export default function MyItemsPage() {
  const [status, setStatus] = useState('OPEN');
  const { data, error, loading } = useAsync(() => itemsApi.list({ mine: true, status, pageSize: 50 }), [status]);

  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Minhas publicações</h1>
      <div role="tablist" aria-label="Situação" className="flex gap-2">
        {[['OPEN', 'Em aberto'], ['RESOLVED', 'Resolvidas']].map(([value, label]) => (
          <button key={value} role="tab" aria-selected={status === value} onClick={() => setStatus(value)}
            className={`rounded px-4 py-2 text-sm font-medium ${status === value ? 'bg-blue-700 text-white' : 'border border-slate-400'}`}>
            {label}
          </button>
        ))}
      </div>
      {error && <Alert>{error.message}</Alert>}
      {loading ? <Loading /> : <ItemGrid items={data?.items} emptyMessage="Você não tem publicações aqui." />}
    </section>
  );
}
