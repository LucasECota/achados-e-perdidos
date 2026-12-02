/** Converte os "details" de erro da API em { campo: mensagem }. */
export const toFieldErrors = (err) =>
  Object.fromEntries((err?.details ?? []).map((d) => [d.field, d.message]));
