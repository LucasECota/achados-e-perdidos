/** <output> tem papel implícito de "status": leitores de tela anunciam o texto. */
export default function Loading({ label = 'Carregando...' }) {
  return <output className="block py-8 text-center text-neutral-600">{label}</output>;
}
