import { useSearchParams, Link } from 'react-router';
import { itemsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import SearchFilters from '../components/SearchFilters.jsx';
import ItemGrid from '../components/ItemGrid.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';

const FILTER_KEYS = ['q', 'type', 'category', 'location'];

export default function ItemsPage() {
  // Filtros ficam na URL: permitem voltar/compartilhar uma busca
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) ?? '']));
  const page = Number(params.get('page') ?? 1);
  const key = params.toString();

  const { data, error, loading } = useAsync(() => itemsApi.list({ ...filters, page }), key);

  const search = (f) => setParams(Object.fromEntries(Object.entries(f).filter(([, v]) => v)));
  const goTo = (p) => { params.set('page', p); setParams(params); };

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Objetos perdidos e encontrados</h1>
        <Link to="/objetos/novo" className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700">+ Publicar objeto</Link>
      </div>
      <SearchFilters key={key} initial={filters} onSearch={search} />
      {error && <Alert>{error.message}</Alert>}
      {loading ? <Loading /> : data && (
        <>
          <p className="text-sm text-neutral-600" aria-live="polite">{data.total} resultado(s)</p>
          <ItemGrid items={data.items} />
          {data.totalPages > 1 && (
            <nav aria-label="Paginação" className="flex flex-wrap items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => goTo(page - 1)} className="rounded border px-3 py-2 disabled:opacity-50">Anterior</button>
              <span>Página {page} de {data.totalPages}</span>
              <button disabled={page >= data.totalPages} onClick={() => goTo(page + 1)} className="rounded border px-3 py-2 disabled:opacity-50">Próxima</button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
