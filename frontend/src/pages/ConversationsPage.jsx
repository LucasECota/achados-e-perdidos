import { Link } from 'react-router';
import { conversationsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';
import { TypeBadge } from '../components/Badge.jsx';
import { formatDateTime } from '../utils/format.js';

export default function ConversationsPage() {
  const { user } = useAuth();
  const { data, error, loading } = useAsync(() => conversationsApi.list());

  if (loading) return <Loading />;
  if (error && !data) return <Alert>{error.message}</Alert>;

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-bold">Mensagens</h1>
      {!data.length && <p className="text-neutral-600">Nenhuma conversa ainda.</p>}
      <ul className="flex flex-col divide-y rounded-lg bg-white shadow-sm">
        {data.map((c) => {
          const other = c.requester.id === user.id ? c.item.author : c.requester;
          return (
            <li key={c.id}>
              <Link to={`/mensagens/${c.id}`} className="flex items-center gap-3 p-4 hover:bg-neutral-50">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-semibold"><TypeBadge type={c.item.type} /> {c.item.title}</p>
                  <p className="text-sm text-neutral-600">com {other.name}{c.lastMessage && ` · ${formatDateTime(c.lastMessage.createdAt)}`}</p>
                  {c.lastMessage && <p className="line-clamp-1 text-sm text-neutral-700">{c.lastMessage.content}</p>}
                </div>
                {c.unreadCount > 0 && (
                  <span className="rounded-full bg-ufop-600 px-2 py-0.5 text-xs font-bold text-white">
                    {c.unreadCount}<span className="sr-only"> não lidas</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
