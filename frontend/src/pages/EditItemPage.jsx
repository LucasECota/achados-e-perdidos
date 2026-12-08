import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { itemsApi } from '../api/services.js';
import { useAsync } from '../hooks/useAsync.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import ItemForm from '../components/ItemForm.jsx';
import Loading from '../components/Loading.jsx';
import Alert from '../components/Alert.jsx';

export default function EditItemPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: item, error, loading } = useAsync(() => itemsApi.get(id), id);

  if (loading) return <Loading />;
  if (error) return <Alert>{error.message}</Alert>;
  // Só o autor edita (o servidor também confere)
  if (item.author.id !== user.id) return <Navigate to={`/objetos/${id}`} replace />;

  const save = async (formData) => {
    await itemsApi.update(item.id, formData);
    navigate(`/objetos/${item.id}`, { replace: true, state: { message: 'Alterações salvas!' } });
  };

  return (
    <section className="mx-auto max-w-2xl rounded-lg bg-white p-4 shadow-sm sm:p-6">
      <h1 className="mb-4 text-2xl font-bold">Editar publicação</h1>
      <ItemForm item={item} submitLabel="Salvar alterações" submittingLabel="Salvando..." onSubmit={save}>
        <Link to={`/objetos/${item.id}`} replace className="rounded border border-neutral-400 px-4 py-2 text-center font-medium hover:bg-neutral-100">
          Cancelar
        </Link>
      </ItemForm>
    </section>
  );
}
