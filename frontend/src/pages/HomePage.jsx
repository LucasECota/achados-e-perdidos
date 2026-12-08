import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { itemsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import ItemGrid from '../components/ItemGrid.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';

export default function HomePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { data, error, loading } = useAsync(() => itemsApi.list({ pageSize: 3 }));

  const search = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/objetos?q=${encodeURIComponent(q.trim())}` : '/objetos');
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Destaque: busca e ações principais */}
      <section aria-labelledby="titulo-busca" className="rounded-lg border-t-4 border-ufop-600 bg-white p-4 shadow-sm sm:p-10">
        <h1 id="titulo-busca" className="text-2xl font-bold sm:text-3xl">O que você está procurando?</h1>

        <p className="mt-1 text-neutral-600">
          Um espaço para a comunidade da UFOP divulgar objetos perdidos e encontrados e combinar a devolução.
          Criado por <strong>Lucas Emanuel Cota Carneiro</strong>, aluno de Engenharia de Computação da UFOP.
        </p>

        <search className="mt-5 block">
          <form onSubmit={search} className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="busca-inicial" className="sr-only">Buscar objeto</label>
            <input
              id="busca-inicial"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ex.: carteira, chave, garrafa azul"
              className="min-w-0 rounded border border-neutral-400 px-4 py-3 text-lg sm:flex-1"
            />
            <button className="rounded bg-ufop-600 px-6 py-3 text-lg font-medium text-white hover:bg-ufop-700">Buscar</button>
          </form>
        </search>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            to="/objetos/novo?tipo=LOST"
            className="flex flex-col rounded border-2 border-lost px-5 py-4 hover:bg-orange-50"
          >
            <span className="text-lg font-bold text-lost">Perdi algo</span>
            <span className="text-sm text-neutral-700">Publique o que você perdeu para que alguém possa te avisar.</span>
          </Link>
          <Link
            to="/objetos/novo?tipo=FOUND"
            className="flex flex-col rounded border-2 border-found px-5 py-4 hover:bg-green-50"
          >
            <span className="text-lg font-bold text-found">Achei algo</span>
            <span className="text-sm text-neutral-700">Publique o que encontrou para ajudar o dono a recuperar.</span>
          </Link>
        </div>
      </section>

      {/* Publicações recentes */}
      <section aria-labelledby="titulo-recentes" className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-2">
          <h2 id="titulo-recentes" className="border-l-4 border-ufop-600 pl-3 text-xl font-bold">Publicações recentes</h2>
          <Link to="/objetos" className="text-sm font-medium text-ufop-600 underline">Ver todas</Link>
        </div>
        {error && <Alert>{error.message}</Alert>}
        {loading ? <Loading /> : data && <ItemGrid items={data.items} emptyMessage="Nenhuma publicação ainda." />}
      </section>
    </div>
  );
}
