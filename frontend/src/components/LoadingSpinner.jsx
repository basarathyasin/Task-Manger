function LoadingSpinner({ label = "Loading...", fullScreen = false }) {
  const wrapperClasses = fullScreen
    ? "flex min-h-screen items-center justify-center"
    : "flex items-center justify-center py-10";

  return (
    <div className={wrapperClasses}>
      <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-white/80 px-5 py-4 shadow-panel">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
        <span className="text-sm font-semibold text-ink">{label}</span>
      </div>
    </div>
  );
}

export default LoadingSpinner;
