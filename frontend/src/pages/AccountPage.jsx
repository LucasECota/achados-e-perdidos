import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { accountApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import FormField from '../components/FormField.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';
import TrashIcon from '../components/TrashIcon.jsx';
import { toFieldErrors } from '../utils/fieldErrors.js';

const formatLongDate = (iso) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

// Tempo para a pessoa ler as consequências antes de poder confirmar
const WAIT_SECONDS = 5;

function Stat({ label, value }) {
  return (
    <div className="rounded bg-neutral-100 p-4">
      <dt className="text-sm text-neutral-600">{label}</dt>
      <dd className="text-2xl font-bold">{value}</dd>
    </div>
  );
}

export default function AccountPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { data: account, error, loading } = useAsync(() => accountApi.get());

  const dialogRef = useRef(null);
  const [password, setPassword] = useState('');
  const [deleteError, setDeleteError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(WAIT_SECONDS);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Contagem regressiva enquanto o diálogo está aberto
  useEffect(() => {
    if (!dialogOpen || secondsLeft === 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [dialogOpen, secondsLeft]);

  const openDialog = () => {
    setPassword('');
    setDeleteError(null);
    setSecondsLeft(WAIT_SECONDS);
    setDialogOpen(true);
    dialogRef.current.showModal();
  };

  const confirmDelete = async (e) => {
    e.preventDefault();
    if (secondsLeft > 0) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await accountApi.remove(password);
      dialogRef.current.close();
      logout();
      navigate('/login', { replace: true, state: { message: 'Sua conta foi excluída.' } });
    } catch (err) {
      setDeleteError(err);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <Alert>{error.message}</Alert>;

  const fe = toFieldErrors(deleteError);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-bold">Minha conta</h1>

      <section aria-labelledby="dados" className="rounded-lg border-t-4 border-ufop-600 bg-white p-4 shadow-sm sm:p-6">
        <h2 id="dados" className="mb-4 text-lg font-bold">Meus dados</h2>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
          <dt className="font-medium text-neutral-600">Nome</dt>
          <dd>{account.name}</dd>
          <dt className="font-medium text-neutral-600">Email institucional</dt>
          <dd className="break-all">{account.email}</dd>
          <dt className="font-medium text-neutral-600">Membro desde</dt>
          <dd>{formatLongDate(account.createdAt)}</dd>
        </dl>
      </section>

      <section aria-labelledby="atividade" className="rounded-lg bg-white p-4 shadow-sm sm:p-6">
        <h2 id="atividade" className="mb-4 text-lg font-bold">Minha atividade</h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Objetos perdidos" value={account.stats.lost} />
          <Stat label="Objetos encontrados" value={account.stats.found} />
          <Stat label="Resolvidos" value={account.stats.resolved} />
          <Stat label="Conversas" value={account.stats.conversations} />
        </dl>
      </section>

      <section aria-labelledby="excluir" className="rounded-lg border border-red-300 bg-white p-4 shadow-sm sm:p-6">
        <h2 id="excluir" className="text-lg font-bold text-red-800">Excluir conta</h2>
        <p className="mt-1 text-neutral-700">
          Suas publicações, conversas e mensagens serão apagadas permanentemente. Essa ação não pode ser desfeita.
        </p>
        <button
          type="button"
          onClick={openDialog}
          className="mt-4 inline-flex items-center gap-2 rounded border-2 border-red-700 px-4 py-2 font-medium text-red-700 hover:bg-red-50"
        >
          <TrashIcon />
          Excluir minha conta
        </button>
      </section>

      {/* <dialog> nativo: prende o foco, fecha com Esc e é anunciado como modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="dialog-titulo"
        onClose={() => setDialogOpen(false)}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg p-0 shadow-xl backdrop:bg-black/50"
      >
        <form onSubmit={confirmDelete} className="flex flex-col gap-4 p-6" noValidate>
          <h2 id="dialog-titulo" className="text-lg font-bold text-red-800">Tem certeza que quer excluir sua conta?</h2>
          <p className="text-sm text-neutral-700">
            Isso vai apagar sua conta, <strong>{account.stats.lost + account.stats.found} publicação(ões)</strong> e{' '}
            <strong>{account.stats.conversations} conversa(s)</strong>. Digite sua senha para confirmar.
          </p>
          {deleteError && !deleteError.details && <Alert>{deleteError.message}</Alert>}
          <FormField
            label="Senha"
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fe.password}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => dialogRef.current.close()}
              className="rounded border border-neutral-400 px-4 py-2 font-medium hover:bg-neutral-100"
            >
              Cancelar
            </button>
            <button
              disabled={deleting || secondsLeft > 0}
              className="inline-flex items-center gap-2 rounded bg-red-700 px-4 py-2 font-medium text-white hover:bg-red-800 disabled:opacity-60"
            >
              <TrashIcon />
              {deleting ? 'Excluindo...' : secondsLeft > 0 ? `Excluir conta (${secondsLeft})` : 'Excluir conta'}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
