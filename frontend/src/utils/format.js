export const TYPE_LABELS = { LOST: 'Perdido', FOUND: 'Encontrado' };
export const STATUS_LABELS = { OPEN: 'Em aberto', RESOLVED: 'Resolvido' };

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

/** Data no formato do <input type="date">, no fuso local (toISOString usaria UTC). */
const toInputDate = (d) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

/** Limites da data de perda/encontro: de um ano atrás até hoje. */
export const dateLimits = (now = new Date()) => {
  const yearAgo = new Date(now);
  yearAgo.setFullYear(yearAgo.getFullYear() - 1);
  return { min: toInputDate(yearAgo), max: toInputDate(now) };
};
