import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import Logo from './Logo.jsx';

const navLinkClass = ({ isActive }) =>
  `block px-4 py-3 text-sm font-medium text-white border-b-4 ${
    isActive ? 'border-ufop-600 bg-ufop-line/40' : 'border-transparent hover:bg-ufop-line'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-100 text-neutral-900">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Pular para o conteúdo
      </a>

      <header className="on-dark">
        {/* Faixa institucional vinho, como no ufop.br */}
        <div className="bg-ufop-600">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
            <Link to="/" className="flex items-center gap-3 text-white">
              <Logo className="h-12 w-12 shrink-0" />
              <span className="flex flex-col leading-tight">
                <span className="text-2xl font-bold tracking-tight">Achados e Perdidos</span>
                <span className="text-sm text-ufop-100">Universidade Federal de Ouro Preto</span>
              </span>
            </Link>
            {user && (
              <div className="ml-auto hidden items-center gap-3 text-sm text-white sm:flex">
                <Link to="/minha-conta" className="hover:underline">
                  Olá, <strong>{user.name.split(' ')[0]}</strong>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded border border-white/60 px-3 py-1 hover:bg-ufop-700"
                >
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Barra de menu cinza escuro */}
        <nav aria-label="Principal" className="bg-ufop-nav">
          <ul className="mx-auto flex max-w-6xl flex-wrap px-4">
            {user ? (
              <>
                <li><NavLink to="/" end className={navLinkClass}>Início</NavLink></li>
                {/* "end" evita que Objetos fique ativo também em /objetos/novo */}
                <li><NavLink to="/objetos" end className={navLinkClass}>Objetos</NavLink></li>
                <li><NavLink to="/objetos/novo" className={navLinkClass}>Publicar</NavLink></li>
                <li><NavLink to="/minhas-publicacoes" className={navLinkClass}>Minhas publicações</NavLink></li>
                <li><NavLink to="/mensagens" className={navLinkClass}>Mensagens</NavLink></li>
                <li><NavLink to="/minha-conta" className={navLinkClass}>Minha conta</NavLink></li>
                <li className="sm:hidden">
                  <button type="button" onClick={handleLogout} className="px-4 py-3 text-sm font-medium text-white">
                    Sair
                  </button>
                </li>
              </>
            ) : (
              <>
                <li><NavLink to="/login" className={navLinkClass}>Entrar</NavLink></li>
                <li><NavLink to="/cadastro" className={navLinkClass}>Criar conta</NavLink></li>
              </>
            )}
          </ul>
        </nav>
      </header>

      <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="on-dark bg-ufop-footer text-neutral-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-6 text-sm">
          <Logo className="h-8 w-8 text-white" />
          <div>
            <p className="font-semibold text-white">Achados e Perdidos no Campus</p>
            <p>Universidade Federal de Ouro Preto · Projeto da disciplina de IHC</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
