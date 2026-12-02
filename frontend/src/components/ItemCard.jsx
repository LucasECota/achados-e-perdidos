import { Link } from 'react-router';
import { formatDate } from '../utils/format.js';
import { StatusBadge, TypeBadge } from './Badge.jsx';

export default function ItemCard({ item }) {
  return (
    // h-full: todos os cards de uma linha do grid ficam com a mesma altura.
    // Textos longos ficam em uma linha com "..." (truncate); o texto completo
    // continua no HTML (leitores de tela leem tudo) e aparece ao passar o mouse (title).
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      {item.imageUrl ? (
        <img src={item.imageUrl} alt={`Foto: ${item.title}`} className="h-44 w-full object-cover" />
      ) : (
        <div className="flex h-44 items-center justify-center bg-neutral-100 text-sm text-neutral-500" aria-hidden="true">
          Sem foto
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex gap-2">
          <TypeBadge type={item.type} />
          {item.status === 'RESOLVED' && <StatusBadge status={item.status} />}
        </div>
        <h2 className="truncate text-lg font-semibold" title={item.title}>
          <Link to={`/objetos/${item.id}`} className="after:absolute after:inset-0 hover:underline">{item.title}</Link>
        </h2>
        <p className="truncate text-sm text-neutral-700" title={item.description}>{item.description}</p>
        <dl className="mt-auto grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 text-sm text-neutral-600">
          <dt className="font-medium">Local:</dt><dd className="truncate" title={item.location}>{item.location}</dd>
          <dt className="font-medium">Data:</dt><dd>{formatDate(item.date)}</dd>
          <dt className="font-medium">Categoria:</dt><dd className="truncate" title={item.category}>{item.category}</dd>
        </dl>
      </div>
    </article>
  );
}
