import { Link } from "react-router-dom";

function AuthLayout({ title, subtitle, alternateLabel, alternatePath, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="grid w-full max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="hidden rounded-[2rem] bg-ink p-10 text-white shadow-panel lg:block">
          <div className="flex h-full flex-col justify-between">
            <div>
              <p className="font-display text-4xl font-bold">FlowBoard</p>
              <p className="mt-4 max-w-md text-sm text-white/75">
                A focused task management system for admins, managers, and members working together.
              </p>
            </div>
            <div className="space-y-4">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm font-semibold">Admin</p>
                <p className="mt-1 text-sm text-white/70">Create projects and assign managers.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm font-semibold">Manager</p>
                <p className="mt-1 text-sm text-white/70">Break work into tasks and assign execution.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm font-semibold">Member</p>
                <p className="mt-1 text-sm text-white/70">Move work through the board and collaborate with comments.</p>
              </div>
            </div>
          </div>
        </section>
        <section className="glass-panel rounded-[2rem] p-6 sm:p-8">
          <p className="font-display text-3xl font-bold text-ink">{title}</p>
          <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-6 text-sm text-slate-600">
            {alternateLabel}{" "}
            <Link className="font-semibold text-brand-700 hover:text-brand-900" to={alternatePath}>
              Continue here
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}

export default AuthLayout;
