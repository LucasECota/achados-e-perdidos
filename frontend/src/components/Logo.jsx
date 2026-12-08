/**
 * Logo: lupa com contorno interrompido e um "?" dentro.
 * Usa o princípio de fechamento da Gestalt: o contorno tem lacunas,
 * mas quem olha completa o círculo.
 * A cor vem de `currentColor` (ex.: text-white no cabeçalho, text-ufop-600 no fundo claro).
 */
export default function Logo({ className = 'h-10 w-10', title }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="currentColor"
      stroke="currentColor"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <g fill="none" strokeWidth="10">
        {/* Três partes iguais (92° cada, lacunas de 28°); o cabo sai do meio de uma delas */}
        <path d="M82.00 49.44 A32 32 0 0 1 49.44 82.00" />
        <path d="M34.49 77.99 A32 32 0 0 1 22.57 33.52" />
        <path d="M33.52 22.57 A32 32 0 0 1 77.99 34.49" />
        <path d="M74 74 L104 104" strokeWidth="14" />
      </g>
      <path d="M40 42 C40 34 46 30 51 30 C57 30 62 34 62 40 C62 46 55 47 53 52 L53 56 H47 V51 C48 45 55 44 55 40 C55 38 53 36 51 36 C48 36 47 38 47 42 Z" />
      <rect x="47" y="61" width="6" height="6" />
    </svg>
  );
}
