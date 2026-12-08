import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Executa uma função assíncrona e expõe { data, error, loading, reload }.
 *
 * `key` identifica a requisição: quando muda (ex.: id da rota, filtros),
 * a função roda de novo. `loading` é derivado da chave, sem setState
 * síncrono dentro do efeito. Os dados anteriores continuam visíveis
 * enquanto a nova requisição não termina (útil para polling).
 */
export function useAsync(fn, key = '') {
  // Guarda sempre a versão mais recente da função sem precisar dela nas dependências
  const fnRef = useRef(fn);
  useLayoutEffect(() => {
    fnRef.current = fn;
  });

  const [version, setVersion] = useState(0);
  const requestKey = `${key}#${version}`;
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    let active = true;
    fnRef.current().then(
      (data) => active && setResult({ key: requestKey, data, error: null }),
      // Mantém os dados anteriores: uma falha ao atualizar não limpa a tela
      (error) => active && setResult((previous) => ({ key: requestKey, data: previous.data, error })),
    );
    return () => {
      active = false;
    };
  }, [requestKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data: result.data, error: result.error, loading: result.key !== requestKey, reload };
}
