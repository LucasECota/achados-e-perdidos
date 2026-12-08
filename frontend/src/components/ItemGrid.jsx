import ItemCard from './ItemCard.jsx';

export default function ItemGrid({ items, emptyMessage = 'Nenhum objeto encontrado.' }) {
  if (!items?.length) return <p className="py-8 text-center text-neutral-600">{emptyMessage}</p>;
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id} className="relative"><ItemCard item={item} /></li>
      ))}
    </ul>
  );
}
