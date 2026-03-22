import Navbar from "./Navbar";

function AppShell({ title, subtitle, children, actions }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-4xl font-bold text-ink">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">{subtitle}</p>
          </div>
          {actions ? <div>{actions}</div> : null}
        </div>
        {children}
      </main>
    </div>
  );
}

export default AppShell;
