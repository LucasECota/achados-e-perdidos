import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';
import Logo from './Logo.jsx';

// No celular o item ativo é marcado na lateral; no computador, embaixo
const navLinkClass = ({ isActive }) =>
  `block px-4 py-3 text-base font-medium text-white border-l-4 md:border-l-0 md:border-b-4 md:text-sm ${
    isActive ? 'border-ufop-600 bg-ufop-line/40' : 'border-transparent hover:bg-ufop-line'
  }`;

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // O menu do celular fica aberto só na página em que foi aberto:
  // ao navegar, a chave da página muda e ele fecha sozinho
  const location = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const menuOpen = openAt === location.key;

  const handleKeyDown = (e) => {
    if (e.key !== 'Escape' || !menuOpen) return;
    setOpenAt(null);
    document.getElementById('botao-menu').focus();
  };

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

      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- só captura o Esc do menu */}
      <header className="on-dark" onKeyDown={handleKeyDown}>
        {/* Faixa institucional vinho, como no ufop.br */}
        <div className="bg-ufop-600">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:gap-4 md:py-4">
            <Link to="/" className="flex min-w-0 items-center gap-2 text-white md:gap-3">
              <Logo className="h-10 w-10 shrink-0 md:h-12 md:w-12" />
              <span className="flex flex-col leading-tight">
                <span className="text-lg font-bold tracking-tight md:text-2xl">Achados e Perdidos</span>
                <span className="text-xs text-ufop-100 md:text-sm">Universidade Federal de Ouro Preto</span>
              </span>
            </Link>
            {user && (
              <div className="ml-auto hidden items-center gap-3 text-sm text-white md:flex">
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
          {/* Celular: botão na barra cinza, à esquerda, onde fica o menu no computador */}
          {user && (
            <div className="px-4 py-2 md:hidden">
              <button
                id="botao-menu"
                type="button"
                aria-expanded={menuOpen}
                aria-controls="menu-principal"
                onClick={() => setOpenAt(menuOpen ? null : location.key)}
                className="flex min-h-11 items-center gap-2 rounded border border-white/60 px-3 text-sm font-medium text-white hover:bg-ufop-line"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d={menuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
                </svg>
                {menuOpen ? 'Fechar' : 'Menu'}
              </button>
            </div>
          )}
          <ul
            id="menu-principal"
            className={`mx-auto max-w-6xl md:flex md:flex-wrap md:px-4 ${
              // Sem login são só dois links: não precisam ficar escondidos
              user ? (menuOpen ? 'flex flex-col' : 'hidden') : 'flex px-4'
            }`}
          >
            {user ? (
              <>
                <li><NavLink to="/" end className={navLinkClass}>Início</NavLink></li>
                {/* "end" evita que Objetos fique ativo também em /objetos/novo */}
                <li><NavLink to="/objetos" end className={navLinkClass}>Objetos</NavLink></li>
                <li><NavLink to="/objetos/novo" className={navLinkClass}>Publicar</NavLink></li>
                <li><NavLink to="/minhas-publicacoes" className={navLinkClass}>Minhas publicações</NavLink></li>
                <li><NavLink to="/mensagens" className={navLinkClass}>Mensagens</NavLink></li>
                <li><NavLink to="/minha-conta" className={navLinkClass}>Minha conta</NavLink></li>
                <li className="border-t border-ufop-line md:hidden">
                  <button type="button" onClick={handleLogout} className="w-full px-5 py-3 text-left text-base font-medium text-white hover:bg-ufop-line">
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

      <main id="conteudo" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 md:py-8">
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
