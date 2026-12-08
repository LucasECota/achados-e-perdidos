import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { conversationsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';
import BackLink from '../components/BackLink.jsx';
import DeleteConversationButton from '../components/DeleteConversationButton.jsx';
import { formatDateTime } from '../utils/format.js';

const POLL_MS = 5000;

export default function ConversationPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, error, loading, reload } = useAsync(() => conversationsApi.get(id), id);
  const [text, setText] = useState('');
  const [sendError, setSendError] = useState(null);
  const [sending, setSending] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(location.state?.message ?? null);
  const endRef = useRef(null);

  // Atualização simples por polling (pode ser trocada por WebSocket depois)
  useEffect(() => {
    const timer = setInterval(reload, POLL_MS);
    return () => clearInterval(timer);
  }, [reload]);

  const messageCount = data?.messages.length ?? 0;
  useEffect(() => {
    if (messageCount > 0) endRef.current?.scrollIntoView({ block: 'end' });
  }, [messageCount]);

  if (loading && !data) return <Loading />;
  if (error && !data) return <Alert>{error.message}</Alert>;

  const other = data.requester.id === user.id ? data.item.author : data.requester;

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    setSendError(null);
    setSuccess(null);
    try {
      await conversationsApi.send(id, text);
      setText('');
      setSuccess('Mensagem enviada!');
      reload();
    } catch (err) {
      // O texto continua no campo para a pessoa tentar de novo
      setSendError(`Mensagem não enviada. ${err.message}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4">
      <BackLink fallback="/mensagens" historyBack={false}>Todas as conversas</BackLink>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold">Conversa com {other.name}</h1>
          <p className="text-sm text-neutral-600">Sobre: <Link to={`/objetos/${data.item.id}`} className="underline">{data.item.title}</Link></p>
        </div>
        <DeleteConversationButton
          conversationId={data.id}
          name={other.name}
          onDeleted={() => navigate('/mensagens', { replace: true, state: { message: 'Conversa excluída.' } })}
          className="inline-flex items-center gap-2 rounded border border-red-700 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          Excluir conversa
        </DeleteConversationButton>
      </header>
      <ol aria-label="Mensagens" aria-live="polite" className="flex max-h-[60dvh] flex-col gap-2 overflow-y-auto rounded-lg bg-white p-3 sm:p-4 shadow-sm">
        {data.messages.map((m) => {
          const mine = m.senderId === user.id;
          return (
            <li key={m.id} className={`max-w-[80%] rounded-lg px-3 py-2 ${mine ? 'self-end bg-ufop-600 text-white' : 'self-start bg-neutral-100'}`}>
              <span className="sr-only">{mine ? 'Você' : other.name}: </span>
              <p className="whitespace-pre-line">{m.content}</p>
              <time dateTime={m.createdAt} className={`block text-xs ${mine ? 'text-ufop-100' : 'text-neutral-500'}`}>{formatDateTime(m.createdAt)}</time>
            </li>
          );
        })}
        <li ref={endRef} aria-hidden="true" />
      </ol>
      {/* Um aviso só: o do envio é mais específico que o da atualização automática */}
      <Alert>{sendError ?? error?.message}</Alert>
      <Alert type="success">{success}</Alert>
      <form onSubmit={send} className="flex gap-2">
        <label htmlFor="new-msg" className="sr-only">Nova mensagem</label>
        <input id="new-msg" value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva uma mensagem..." className="min-w-0 flex-1 rounded border border-neutral-400 px-3 py-2" />
        <button disabled={sending} className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700 disabled:opacity-60">
          {sending ? 'Enviando...' : 'Enviar'}
        </button>
      </form>
    </section>
  );
}
