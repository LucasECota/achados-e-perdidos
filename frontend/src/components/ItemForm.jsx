import { useEffect, useRef, useState } from 'react';
import { itemsApi } from '../api/services.js';
import FormField from './FormField.jsx';
import ImageUpload from './ImageUpload.jsx';
import Alert from './Alert.jsx';
import UnsavedChangesGuard from './UnsavedChangesGuard.jsx';
import { toFieldErrors } from '../utils/fieldErrors.js';
import { dateLimits } from '../utils/format.js';

/**
 * Formulário usado para publicar e para editar (mesmo layout nos dois casos).
 *
 * `onSubmit` recebe o FormData e pode lançar o erro da API, que é mostrado aqui.
 * `item` preenche os campos na edição; `children` são ações extras (ex.: "Cancelar").
 */
export default function ItemForm({ item, initialType = 'LOST', submitLabel, submittingLabel, onSubmit, children }) {
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState(item?.type ?? initialType);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const dirtyRef = useRef(false);
  const markDirty = () => { dirtyRef.current = true; };

  useEffect(() => { itemsApi.categories().then(setCategories).catch(setError); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData(e.currentTarget);
      if (!formData.get('image')?.size) formData.delete('image');
      // Salvando: a navegação que vem depois não deve disparar o aviso
      dirtyRef.current = false;
      await onSubmit(formData);
    } catch (err) {
      markDirty();
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const fe = toFieldErrors(error);
  const isLost = type === 'LOST';
  const limits = dateLimits();
  const savedDate = item?.date.slice(0, 10);
  // Ao editar uma publicação antiga, a data que ela já tem continua válida
  const minDate = savedDate && savedDate < limits.min ? savedDate : limits.min;

  return (
    <>
      <UnsavedChangesGuard dirtyRef={dirtyRef} />
      <form onSubmit={submit} onChange={markDirty} className="flex flex-col gap-4" noValidate>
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

        <FormField label="Nome do objeto" name="title" required placeholder="Ex.: Carteira preta" defaultValue={item?.title} error={fe.title} />
        <FormField label="Descrição" name="description" as="textarea" rows={4} required hint="Cor, marca, detalhes que ajudem a identificar" defaultValue={item?.description} error={fe.description} />
        <div className="grid gap-4 sm:grid-cols-2">
          {/* key: remonta o select quando as categorias chegam, para marcar a categoria atual */}
          <FormField key={categories.length} label="Categoria" name="category" as="select" required defaultValue={item?.category ?? ''} error={fe.category}>
            <option value="" disabled>Selecione...</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </FormField>
          <FormField label={isLost ? 'Data da perda' : 'Data em que encontrou'} name="date" type="date" min={minDate} max={limits.max} defaultValue={savedDate ?? limits.max} required error={fe.date} />
        </div>
        <FormField label={isLost ? 'Onde perdeu?' : 'Onde encontrou?'} name="location" required placeholder="Ex.: Biblioteca ou Bloco B, sala 201" defaultValue={item?.location} error={fe.location} />
        <ImageUpload name="image" currentUrl={item?.imageUrl} error={fe.image} />

        <div className="flex flex-col gap-2 sm:flex-row-reverse">
          <button disabled={submitting} className="flex-1 rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700 disabled:opacity-60">
            {submitting ? submittingLabel : submitLabel}
          </button>
          {children}
        </div>
      </form>
    </>
  );
}
