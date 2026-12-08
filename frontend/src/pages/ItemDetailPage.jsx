import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { itemsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';
import BackLink from '../components/BackLink.jsx';
import { StatusBadge, TypeBadge } from '../components/Badge.jsx';
import { formatDate } from '../utils/format.js';

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const CheckIcon = () => <Icon path="M5 12.5l4.5 4.5L19 7.5" />;
const ReopenIcon = () => <Icon path="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" />;
const PencilIcon = () => <Icon path="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4" />;
const TrashIcon = () => <Icon path="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />;

export default function ItemDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [success, setSuccess] = useState(location.state?.message ?? null);
  const { data: item, error, loading, reload } = useAsync(() => itemsApi.get(id), id);
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState(null);
  const dialogRef = useRef(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  if (loading && !item) return <Loading />;
  if (error && !item) return <Alert>{error.message}</Alert>;

  const isAuthor = item.author.id === user.id;

  const contact = async (e) => {
    e.preventDefault();
    setActionError(null);
    setSuccess(null);
    try {
      const conversation = await itemsApi.contact(item.id, message);
      navigate(`/mensagens/${conversation.id}`, { state: { message: 'Mensagem enviada!' } });
    } catch (err) { setActionError(`Mensagem não enviada. ${err.message}`); }
  };

  const toggleStatus = async () => {
    const resolving = item.status === 'OPEN';
    setActionError(null);
    setSuccess(null);
    try {
      await itemsApi.update(item.id, { status: resolving ? 'RESOLVED' : 'OPEN' });
      setSuccess(resolving ? 'Publicação marcada como resolvida!' : 'Publicação reaberta!');
      reload();
    } catch (err) {
      setActionError(`Não foi possível alterar a situação. ${err.message}`);
    }
  };

  const openDialog = () => {
    setDeleteError(null);
    dialogRef.current.showModal();
  };

  const remove = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await itemsApi.remove(item.id);
      // replace: "voltar" não leva a uma publicação que não existe mais
      navigate('/minhas-publicacoes', { replace: true, state: { message: 'Publicação excluída.' } });
    } catch (err) {
      setDeleteError(`Não foi possível excluir. ${err.message}`);
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      <BackLink fallback="/objetos" />
      <Alert type="success">{success}</Alert>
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
          // Ação principal em destaque; "Editar" e "Excluir" embaixo, em lados opostos
          <div className="mt-auto grid grid-cols-2 gap-3">
            <button type="button" onClick={toggleStatus} className="col-span-2 inline-flex items-center justify-center gap-2 rounded bg-ufop-600 px-4 py-2.5 font-medium text-white hover:bg-ufop-700">
              {item.status === 'OPEN' ? <CheckIcon /> : <ReopenIcon />}
              {item.status === 'OPEN' ? 'Marcar como resolvido' : 'Reabrir publicação'}
            </button>
            {/* replace: depois de salvar, "Voltar" não passa de novo pela edição */}
            <Link to={`/objetos/${item.id}/editar`} replace className="inline-flex min-h-11 items-center justify-center gap-2 rounded border border-neutral-400 px-4 py-2 font-medium hover:bg-neutral-100">
              <PencilIcon />
              Editar
            </Link>
            <button type="button" onClick={openDialog} className="inline-flex min-h-11 items-center justify-center gap-2 rounded border border-red-700 px-4 py-2 font-medium text-red-700 hover:bg-red-50">
              <TrashIcon />
              Excluir
            </button>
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

      {isAuthor && (
        <dialog ref={dialogRef} aria-labelledby="dialog-excluir" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg p-0 shadow-xl backdrop:bg-black/50">
          <div className="flex flex-col gap-4 p-6">
            <h2 id="dialog-excluir" className="text-lg font-bold text-red-800">Tem certeza que quer excluir?</h2>
            <p className="text-sm text-neutral-700">
              A publicação <strong>{item.title}</strong> e as conversas sobre ela serão apagadas. Essa ação não pode ser desfeita.
            </p>
            {deleteError && <Alert>{deleteError}</Alert>}
            <div className="flex justify-end gap-3">
              {/* O foco começa em "Cancelar": apertar Enter sem ler não apaga nada */}
              <button type="button" autoFocus onClick={() => dialogRef.current.close()} className="rounded border border-neutral-400 px-4 py-2 font-medium hover:bg-neutral-100">
                Cancelar
              </button>
              <button type="button" onClick={remove} disabled={deleting} className="inline-flex items-center gap-2 rounded bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-60">
                <TrashIcon />
                {deleting ? 'Excluindo...' : 'Sim, excluir'}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
