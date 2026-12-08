const TOKEN_KEY = 'ap_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Wrapper do fetch: adiciona token, serializa JSON e padroniza erros. */
export async function api(path, { body, ...options } = {}) {
  const headers = { ...options.headers };
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch {
    // Sem rede o navegador só diz "Failed to fetch"
    throw new ApiError(0, 'Não foi possível conectar ao servidor. Verifique sua internet e tente de novo.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event('auth:unauthorized'));
    // Sem corpo JSON (ex.: servidor desligado atrás do proxy)
    const fallback = res.status >= 500 ? 'O servidor não respondeu. Tente de novo em instantes.' : 'Algo deu errado. Tente de novo.';
    throw new ApiError(res.status, data?.error ?? fallback, data?.details);
  }
  return data;
}
