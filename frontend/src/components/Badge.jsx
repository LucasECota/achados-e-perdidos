import { STATUS_LABELS, TYPE_LABELS } from '../utils/format.js';

export function TypeBadge({ type }) {
  const color = type === 'LOST' ? 'bg-lost' : 'bg-found';
  return <span className={`${color} rounded px-2 py-0.5 text-xs font-semibold text-white`}>{TYPE_LABELS[type]}</span>;
}

export function StatusBadge({ status }) {
  const color = status === 'RESOLVED' ? 'bg-neutral-600 text-white' : 'bg-amber-100 text-amber-900';
  return <span className={`${color} rounded px-2 py-0.5 text-xs font-semibold`}>{STATUS_LABELS[status]}</span>;
}
