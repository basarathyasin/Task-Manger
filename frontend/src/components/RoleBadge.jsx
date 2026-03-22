const badgeClasses = {
  admin: "bg-amber-100 text-amber-800",
  manager: "bg-sky-100 text-sky-800",
  member: "bg-emerald-100 text-emerald-800",
};

function RoleBadge({ role }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${badgeClasses[role]}`}>
      {role}
    </span>
  );
}

export default RoleBadge;
