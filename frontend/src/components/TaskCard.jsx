import { Link } from "react-router-dom";

const statusAccent = {
  todo: "border-l-slate-400",
  "in-progress": "border-l-sky-500",
  done: "border-l-emerald-500",
};

function TaskCard({ task, index }) {
  return (
    <div className={`rounded-2xl border-l-4 bg-white p-4 shadow-sm ${statusAccent[task.status]}`} data-index={index}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">{task.title}</p>
          <p className="mt-1 text-sm text-slate-600">{task.description}</p>
        </div>
        <span className="rounded-full bg-brand-50 px-2 py-1 text-xs font-bold uppercase text-brand-700">
          {task.status.replace("-", " ")}
        </span>
      </div>
      <div className="mt-4 space-y-1 text-xs text-slate-500">
        <p>Project: {task.project?.name || "Unknown"}</p>
        <p>Assigned: {task.assignedTo?.name || "Unassigned"}</p>
        <p>Comments: {task.comments?.length || 0}</p>
      </div>
      <Link
        className="mt-4 inline-flex text-sm font-semibold text-brand-700 transition hover:text-brand-900"
        to={`/tasks/${task._id}`}
      >
        View details
      </Link>
    </div>
  );
}

export default TaskCard;
