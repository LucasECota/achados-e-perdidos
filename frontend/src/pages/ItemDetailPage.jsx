import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { itemsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';
import BackLink from '../components/BackLink.jsx';
import { StatusBadge, TypeBadge } from '../components/Badge.jsx';
import { formatDate } from '../utils/format.js';

export default function ItemDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: item, error, loading, reload } = useAsync(() => itemsApi.get(id), id);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState(null);

  if (loading && !item) return <Loading />;
  if (error) return <Alert>{error.message}</Alert>;

  const isAuthor = item.author.id === user.id;

  const contact = async (e) => {
    e.preventDefault();
    try {
      const conversation = await itemsApi.contact(item.id, message);
      navigate(`/mensagens/${conversation.id}`);
    } catch (err) { setActionError(err.message); }
  };

  const toggleStatus = async () => {
    await itemsApi.update(item.id, { status: item.status === 'OPEN' ? 'RESOLVED' : 'OPEN' });
    reload();
  };

  const remove = async () => {
    if (!confirm('Excluir esta publicação?')) return;
    await itemsApi.remove(item.id);
    navigate('/minhas-publicacoes');
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <BackLink fallback="/objetos" />
      <article className="grid gap-4 rounded-lg bg-white p-4 shadow-sm sm:gap-6 sm:p-6 md:grid-cols-2">
      {item.imageUrl
        ? <img src={item.imageUrl} alt={`Foto: ${item.title}`} className="w-full rounded object-cover" />
        : <div className="flex min-h-48 items-center justify-center rounded bg-neutral-100 text-neutral-500">Sem foto</div>}
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex gap-2"><TypeBadge type={item.type} /><StatusBadge status={item.status} /></div>
        <h1 className="text-2xl font-bold">{item.title}</h1>
        <p className="whitespace-pre-line text-neutral-700">{item.description}</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="font-medium">Categoria</dt><dd>{item.category}</dd>
          <dt className="font-medium">Local</dt><dd>{item.location}</dd>
          <dt className="font-medium">{item.type === 'LOST' ? 'Perdido em' : 'Encontrado em'}</dt><dd>{formatDate(item.date)}</dd>
          <dt className="font-medium">Publicado por</dt><dd>{item.author.name}</dd>
        </dl>

        {actionError && <Alert>{actionError}</Alert>}

        {isAuthor ? (
          <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-2">
            <button onClick={toggleStatus} className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700">
              {item.status === 'OPEN' ? 'Marcar como resolvido' : 'Reabrir publicação'}
            </button>
            <button onClick={remove} className="rounded border border-red-700 px-4 py-2 font-medium text-red-700 hover:bg-red-50">Excluir</button>
          </div>
        ) : item.status === 'OPEN' && (
          <form onSubmit={contact} className="mt-auto flex flex-col gap-2">
            <label htmlFor="msg" className="text-sm font-medium">
              {item.type === 'LOST' ? 'Encontrou este objeto? Fale com quem perdeu:' : 'É seu? Fale com quem encontrou:'}
            </label>
            <textarea id="msg" required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="rounded border border-neutral-400 px-3 py-2" placeholder="Descreva detalhes que comprovem que o objeto é seu..." />
            <button className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700">Enviar mensagem</button>
          </form>
        )}
      </div>
      </article>
    </div>
  );
}
