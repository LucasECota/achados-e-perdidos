import { useNavigate, useSearchParams } from 'react-router';
import { itemsApi } from '../api/services.js';
import ItemForm from '../components/ItemForm.jsx';

export default function NewItemPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const create = async (formData) => {
    const item = await itemsApi.create(formData);
    navigate(`/objetos/${item.id}`, { state: { message: 'Publicação criada com sucesso!' } });
  };

  return (
    <section className="mx-auto max-w-2xl rounded-lg bg-white p-4 shadow-sm sm:p-6">
      <h1 className="mb-4 text-2xl font-bold">Publicar objeto</h1>
      <ItemForm
        initialType={params.get('tipo') === 'FOUND' ? 'FOUND' : 'LOST'}
        submitLabel="Publicar"
        submittingLabel="Publicando..."
        onSubmit={create}
      />
    </section>
  );
}
