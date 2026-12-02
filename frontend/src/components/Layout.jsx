import { NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `rounded px-3 py-2 text-sm font-medium ${isActive ? 'bg-blue-800 text-white' : 'text-blue-50 hover:bg-blue-600'}`;

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">
        Pular para o conteúdo
      </a>
      <header className="bg-blue-700 shadow">
        <nav aria-label="Principal" className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3">
          <NavLink to="/" className="mr-auto text-lg font-bold text-white">
            Achados e Perdidos
          </NavLink>
          {user ? (
            <>
              <NavLink to="/" end className={linkClass}>Objetos</NavLink>
              <NavLink to="/objetos/novo" className={linkClass}>Publicar</NavLink>
              <NavLink to="/minhas-publicacoes" className={linkClass}>Minhas publicações</NavLink>
              <NavLink to="/mensagens" className={linkClass}>Mensagens</NavLink>
              <button
                type="button"
                onClick={() => { logout(); navigate('/login'); }}
                className="rounded px-3 py-2 text-sm font-medium text-blue-50 hover:bg-blue-600"
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Entrar</NavLink>
              <NavLink to="/cadastro" className={linkClass}>Criar conta</NavLink>
            </>
          )}
        </nav>
      </header>
      <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="py-4 text-center text-sm text-slate-600">Achados e Perdidos no Campus</footer>
    </div>
  );
}
