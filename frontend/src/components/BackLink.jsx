import { Link, useLocation, useNavigate } from 'react-router';

/**
 * Botão "Voltar" que fica no topo da página.
 *
 * Com `historyBack` (padrão), se a pessoa chegou navegando pelo site, volta
 * para a página anterior (preservando, por exemplo, os filtros da busca).
 * Se abriu o link direto (sem histórico no site), vai para `fallback`.
 * Use `historyBack={false}` quando o rótulo nomeia um destino fixo
 * (ex.: "Todas as conversas"), para o botão ir sempre para lá.
 *
 * É um <Link> de verdade: abre em nova aba com Ctrl+clique e é anunciado
 * como link por leitores de tela.
 */
export default function BackLink({ fallback, historyBack = true, children = 'Voltar' }) {
  const navigate = useNavigate();
  const location = useLocation();
  // "default" é a chave da primeira página carregada: não há para onde voltar dentro do site
  const hasHistory = historyBack && location.key !== 'default';

  const handleClick = (e) => {
    if (!hasHistory || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(-1);
  };

  return (
    <Link
      to={fallback}
      onClick={handleClick}
      className="group inline-flex w-fit items-center gap-1.5 rounded-full border border-neutral-300 bg-white py-1.5 pl-2 pr-4 text-sm font-medium text-neutral-800 shadow-sm hover:border-ufop-600 hover:text-ufop-700"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 text-ufop-600 transition-transform group-hover:-translate-x-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M15 6l-6 6 6 6" />
      </svg>
      {children}
    </Link>
  );
}
