import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { conversationsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';
import { TypeBadge } from '../components/Badge.jsx';
import DeleteConversationButton from '../components/DeleteConversationButton.jsx';
import { formatDateTime } from '../utils/format.js';

// Primeira letra do primeiro e do último nome
const initials = (name) => {
  const parts = name.trim().split(/\s+/);
  return (parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '')).toUpperCase();
};

export default function ConversationsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const { data, error, loading, reload } = useAsync(() => conversationsApi.list());
  const [success, setSuccess] = useState(null);

  if (loading && !data) return <Loading />;
  if (error && !data) return <Alert>{error.message}</Alert>;

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-bold">Mensagens</h1>
      <Alert type="success">{success ?? location.state?.message}</Alert>
      {!data.length && <p className="text-neutral-600">Nenhuma conversa ainda.</p>}
      <ul className="flex flex-col gap-3">
        {data.map((c) => {
          const other = c.requester.id === user.id ? c.item.author : c.requester;
          const unread = c.unreadCount > 0;
          return (
            // A lixeira fica fora do link: um botão não pode ficar dentro de outro controle
            <li key={c.id} className={`flex overflow-hidden rounded-lg border bg-white shadow-sm hover:border-ufop-600 ${unread ? 'border-ufop-600' : 'border-neutral-200'}`}>
              <Link to={`/mensagens/${c.id}`} className="flex min-w-0 flex-1 gap-3 p-4">
                {/* Iniciais: ajudam a reconhecer a pessoa de relance */}
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ufop-600 font-bold text-white">
                  {initials(other.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="min-w-0 truncate text-lg font-bold text-ufop-700">{other.name}</p>
                    {c.lastMessage && <p className="text-xs text-neutral-500">{formatDateTime(c.lastMessage.createdAt)}</p>}
                  </div>
                  <p className="mt-0.5 flex items-center gap-2 text-sm text-neutral-600">
                    <TypeBadge type={c.item.type} /> <span className="truncate">{c.item.title}</span>
                  </p>
                  {c.lastMessage && (
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <p className={`truncate text-sm ${unread ? 'font-semibold text-neutral-900' : 'text-neutral-700'}`}>
                        {c.lastMessage.senderId === user.id && <span className="text-neutral-500">Você: </span>}
                        {c.lastMessage.content}
                      </p>
                      {unread && (
                        <span className="shrink-0 rounded-full bg-ufop-600 px-2 py-0.5 text-xs font-bold text-white">
                          {c.unreadCount}<span className="sr-only"> não lidas</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
              <DeleteConversationButton
                conversationId={c.id}
                name={other.name}
                onDeleted={() => { setSuccess('Conversa excluída.'); reload(); }}
                className="flex w-12 shrink-0 items-center justify-center border-l border-neutral-200 text-neutral-500 hover:bg-red-50 hover:text-red-700"
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
