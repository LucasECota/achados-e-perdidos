import { useEffect, useId, useRef, useState } from 'react';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

const formatSize = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/**
 * Campo de foto com botão próprio no lugar do "Escolher arquivo" do navegador.
 *
 * O <input type="file"> continua no formulário (o FormData o envia normalmente),
 * só fica visualmente escondido; o <label> estilizado como botão abre o seletor.
 * Como o input não usa display:none, ele segue acessível pelo teclado (Tab + Enter/Espaço)
 * e por leitores de tela.
 */
export default function ImageUpload({ name = 'image', label = 'Foto (opcional)', currentUrl, error: serverError }) {
  const id = useId();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [localError, setLocalError] = useState(null);

  // Libera a URL temporária da prévia quando ela muda ou o componente sai da tela
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const clear = () => {
    inputRef.current.value = '';
    setFile(null);
    setPreview(null);
  };

  const handleChange = (e) => {
    const selected = e.target.files[0];
    setLocalError(null);
    if (!selected) return clear();

    if (!ACCEPTED.includes(selected.type)) {
      clear();
      return setLocalError('Formato não aceito. Escolha uma imagem JPG, PNG ou WEBP.');
    }
    if (selected.size > MAX_SIZE) {
      clear();
      return setLocalError(`A imagem tem ${formatSize(selected.size)}. O limite é 5 MB.`);
    }

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const error = localError ?? serverError;

  return (
    <div className="flex flex-col gap-1">
      <span id={`${id}-label`} className="text-sm font-medium">{label}</span>
      <p id={`${id}-hint`} className="text-xs text-neutral-600">JPG, PNG ou WEBP, até 5 MB</p>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          id={id}
          type="file"
          name={name}
          accept={ACCEPTED.join(',')}
          onChange={handleChange}
          aria-labelledby={`${id}-label`}
          aria-describedby={[`${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')}
          aria-invalid={Boolean(error)}
          className="peer sr-only"
        />
        <label
          htmlFor={id}
          className="inline-flex cursor-pointer items-center gap-2 rounded bg-ufop-600 px-4 py-2 font-medium text-white hover:bg-ufop-700 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ufop-600"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            <path d="M7 9l5-5 5 5" />
            <path d="M12 4v12" />
          </svg>
          {file || currentUrl ? 'Trocar foto' : 'Escolher foto'}
        </label>

        <span className="max-w-full min-w-0 truncate text-sm text-neutral-700" aria-live="polite">
          {file ? `${file.name} (${formatSize(file.size)})` : currentUrl ? 'Mantendo a foto atual' : 'Nenhuma foto selecionada'}
        </span>
      </div>

      {error && <p id={`${id}-error`} className="text-sm text-red-700">{error}</p>}

      {!preview && currentUrl && (
        <img src={currentUrl} alt="Foto atual da publicação" className="mt-2 max-h-60 self-start rounded border border-neutral-200 object-contain" />
      )}

      {preview && (
        <div className="mt-2 flex flex-col items-start gap-2">
          <img src={preview} alt="Pré-visualização da foto escolhida" className="max-h-60 rounded border border-neutral-200 object-contain" />
          <button
            type="button"
            onClick={clear}
            className="rounded border border-neutral-400 px-3 py-1 text-sm font-medium hover:bg-neutral-100"
          >
            {currentUrl ? 'Voltar para a foto atual' : 'Remover foto'}
          </button>
        </div>
      )}
    </div>
  );
}
