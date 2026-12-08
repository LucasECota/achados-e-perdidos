import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { itemsApi } from '../api/services.js';
import FormField from '../components/FormField.jsx';
import ImageUpload from '../components/ImageUpload.jsx';
import Alert from '../components/Alert.jsx';
import { toFieldErrors } from '../utils/fieldErrors.js';

const today = () => new Date().toISOString().slice(0, 10);

export default function NewItemPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get('tipo') === 'FOUND' ? 'FOUND' : 'LOST');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { itemsApi.categories().then(setCategories).catch(setError); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData(e.currentTarget);
      if (!formData.get('image')?.size) formData.delete('image');
      const item = await itemsApi.create(formData);
      navigate(`/objetos/${item.id}`, { state: { message: 'Publicação criada com sucesso!' } });
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const fe = toFieldErrors(error);
  const isLost = type === 'LOST';

  return (
    <section className="mx-auto max-w-2xl rounded-lg bg-white p-4 shadow-sm sm:p-6">
      <h1 className="mb-4 text-2xl font-bold">Publicar objeto</h1>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        {error && !error.details && <Alert>{error.message}</Alert>}

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">O que aconteceu?</legend>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
            {[['LOST', 'Perdi um objeto'], ['FOUND', 'Encontrei um objeto']].map(([value, label]) => (
              <label key={value} className="flex cursor-pointer items-center gap-2 rounded border border-neutral-400 px-4 py-3 sm:py-2 has-checked:border-ufop-600 has-checked:bg-ufop-50">
                <input type="radio" name="type" value={value} checked={type === value} onChange={() => setType(value)} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <FormField label="Nome do objeto" name="title" required placeholder="Ex.: Carteira preta" error={fe.title} />
        <FormField label="Descrição" name="description" as="textarea" rows={4} required hint="Cor, marca, detalhes que ajudem a identificar" error={fe.description} />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Categoria" name="category" as="select" required defaultValue="" error={fe.category}>
            <option value="" disabled>Selecione...</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </FormField>
          <FormField label={isLost ? 'Data da perda' : 'Data em que encontrou'} name="date" type="date" max={today()} defaultValue={today()} required error={fe.date} />
        </div>
        <FormField label={isLost ? 'Onde perdeu?' : 'Onde encontrou?'} name="location" required placeholder="Ex.: Biblioteca, sala 12 do ICEB" error={fe.location} />
        <ImageUpload name="image" error={fe.image} />

        <button disabled={submitting} className="rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700 disabled:opacity-60">
          {submitting ? 'Publicando...' : 'Publicar'}
        </button>
      </form>
    </section>
  );
}
