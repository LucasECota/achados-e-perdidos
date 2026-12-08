import { useRef, useState } from 'react';
import { conversationsApi } from '../api/services.js';
import Alert from './Alert.jsx';
import TrashIcon from './TrashIcon.jsx';

/** Botão de lixeira que pede confirmação antes de excluir a conversa. */
export default function DeleteConversationButton({ conversationId, name, onDeleted, className }) {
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
