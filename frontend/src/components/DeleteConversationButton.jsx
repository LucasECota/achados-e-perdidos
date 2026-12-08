import { useRef, useState } from 'react';
import { conversationsApi } from '../api/services.js';
import Alert from './Alert.jsx';

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

/** Botão de lixeira que pede confirmação antes de excluir a conversa. */
export default function DeleteConversationButton({ conversationId, name, onDeleted, className, children }) {
  const dialogRef = useRef(null);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const open = () => {
    setError(null);
    dialogRef.current.showModal();
  };

  const remove = async () => {
    setDeleting(true);
    setError(null);
    try {
      await conversationsApi.remove(conversationId);
      dialogRef.current.close();
      onDeleted();
    } catch (err) {
      setError(`Não foi possível excluir. ${err.message}`);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <button type="button" onClick={open} aria-label={`Excluir conversa com ${name}`} title="Excluir conversa" className={className}>
        <TrashIcon />
        {children}
      </button>
      <dialog ref={dialogRef} aria-label="Excluir conversa" className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg p-0 text-left shadow-xl backdrop:bg-black/50">
        <div className="flex flex-col gap-4 p-6">
          <h2 className="text-lg font-bold text-red-800">Excluir esta conversa?</h2>
          <p className="text-sm text-neutral-700">
            A conversa com <strong>{name}</strong> será apagada só para você. A outra pessoa continua vendo as mensagens.
          </p>
          <Alert>{error}</Alert>
          {/* "Cancelar" vem primeiro: o <dialog> foca o primeiro botão */}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => dialogRef.current.close()} className="rounded border border-neutral-400 px-4 py-2 font-medium hover:bg-neutral-100">
              Cancelar
            </button>
            <button type="button" onClick={remove} disabled={deleting} className="inline-flex items-center gap-2 rounded bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-60">
              <TrashIcon />
              {deleting ? 'Excluindo...' : 'Sim, excluir'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
