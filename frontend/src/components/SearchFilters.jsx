import { useEffect, useState } from 'react';
import { itemsApi } from '../api/services.js';

/** Filtros de busca: palavra-chave, tipo, categoria e local. */
export default function SearchFilters({ initial, onSearch }) {
  const [filters, setFilters] = useState(initial);
  const [categories, setCategories] = useState([]);

  useEffect(() => { itemsApi.categories().then(setCategories).catch(() => {}); }, []);

  const set = (field) => (e) => setFilters((f) => ({ ...f, [field]: e.target.value }));
  const submit = (e) => { e.preventDefault(); onSearch(filters); };
  const clear = () => { const empty = { q: '', type: '', category: '', location: '' }; setFilters(empty); onSearch(empty); };

  const inputClass = 'rounded border border-neutral-400 bg-white px-3 py-2';

  return (
    <search><form onSubmit={submit} className="grid grid-cols-2 gap-3 rounded-lg bg-white p-4 shadow-sm lg:grid-cols-5">
      <label className="col-span-2 flex flex-col gap-1 text-sm font-medium">
        Buscar
        <input type="search" value={filters.q} onChange={set('q')} placeholder="Nome ou palavra-chave" className={inputClass} />
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
        Tipo
        <select value={filters.type} onChange={set('type')} className={inputClass}>
          <option value="">Todos</option>
          <option value="LOST">Perdidos</option>
          <option value="FOUND">Encontrados</option>
        </select>
      </label>
      <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
        Categoria
        <select value={filters.category} onChange={set('category')} className={inputClass}>
          <option value="">Todas</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="col-span-2 flex flex-col gap-1 text-sm font-medium lg:col-span-1">
        Local
        <input value={filters.location} onChange={set('location')} placeholder="Ex.: Biblioteca, Bloco B" className={inputClass} />
      </label>
      <div className="col-span-2 flex gap-2 lg:col-span-5">
        <button type="submit" className="flex-1 rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700 sm:flex-none">Buscar</button>
        <button type="button" onClick={clear} className="flex-1 rounded border border-neutral-400 px-4 py-2 font-medium hover:bg-neutral-100 sm:flex-none">Limpar filtros</button>
      </div>
    </form></search>
  );
}
