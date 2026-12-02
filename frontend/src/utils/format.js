export const TYPE_LABELS = { LOST: 'Perdido', FOUND: 'Encontrado' };
export const STATUS_LABELS = { OPEN: 'Em aberto', RESOLVED: 'Resolvido' };

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
