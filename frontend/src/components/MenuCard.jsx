function MenuCard({ item, onAdd }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-800">{item.name}</h3>
          <p className="mt-1 text-sm text-slate-500">Freshly prepared in our kitchen</p>
        </div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-600">
          Rs {item.price}
        </span>
      </div>

      <button
        onClick={() => onAdd(item)}
        className="mt-4 w-full rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
      >
        Add to Cart
      </button>
    </div>
  );
}

export default MenuCard;
