function StatCard({ title, value, subtitle }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-soft">
      <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
      <h3 className="mt-2 text-3xl font-bold text-slate-900">{value}</h3>
      {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
    </div>
  );
}

export default StatCard;
