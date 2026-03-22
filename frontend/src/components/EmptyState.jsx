function EmptyState({ title, description }) {
  return (
    <div className="glass-panel rounded-3xl p-10 text-center">
      <h3 className="font-display text-2xl font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-3 max-w-lg text-sm text-slate-600">{description}</p>
    </div>
  );
}

export default EmptyState;
