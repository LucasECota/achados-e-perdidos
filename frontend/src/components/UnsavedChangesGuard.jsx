import { useEffect, useRef } from 'react';
import { useBlocker } from 'react-router';

/**
 * Avisa antes de perder o que foi digitado.
 *
 * `dirtyRef.current` diz se há algo não salvo. Cobre os dois jeitos de sair:
 *  - navegar dentro do site (menu, "Voltar", "Cancelar"): diálogo próprio;
 *  - fechar a aba ou recarregar: aviso do navegador (não dá para personalizar).
 */
export default function UnsavedChangesGuard({ dirtyRef }) {
  const dialogRef = useRef(null);
  // /login fica de fora: ao clicar em "Sair" a sessão já foi encerrada
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirtyRef.current && nextLocation.pathname !== currentLocation.pathname && nextLocation.pathname !== '/login',
  );
  const blocked = blocker.state === 'blocked';

  useEffect(() => {
    if (blocked) dialogRef.current?.showModal();
  }, [blocked]);

  useEffect(() => {
    const warn = (e) => {
      if (dirtyRef.current) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirtyRef]);

  if (!blocked) return null;

  return (
    // onCancel: Esc fecha o diálogo e a pessoa continua no formulário
    <dialog ref={dialogRef} onCancel={() => blocker.reset()} aria-labelledby="dialog-sair" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg p-0 shadow-xl backdrop:bg-black/50">
      <div className="flex flex-col gap-4 p-6">
        <h2 id="dialog-sair" className="text-lg font-bold">Sair sem salvar?</h2>
        <p className="text-sm text-neutral-700">O que você digitou ainda não foi salvo e será perdido.</p>
        {/* A opção segura vem primeiro no código: o <dialog> foca o primeiro botão */}
        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button type="button" onClick={() => blocker.reset()} className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700">
            Continuar preenchendo
          </button>
          <button type="button" onClick={() => blocker.proceed()} className="rounded border border-red-700 px-4 py-2 font-medium text-red-700 hover:bg-red-50">
            Sair e descartar
          </button>
        </div>
      </div>
    </dialog>
  );
}
