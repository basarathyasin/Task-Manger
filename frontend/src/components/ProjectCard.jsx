import RoleBadge from "./RoleBadge";

function ProjectCard({ project }) {
  return (
    <article className="glass-panel rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-semibold text-ink">{project.name}</h3>
          <p className="mt-2 text-sm text-slate-600">{project.description}</p>
        </div>
        {project.manager ? <RoleBadge role={project.manager.role} /> : null}
      </div>
      <div className="mt-5 space-y-2 text-sm text-slate-700">
        <p>
          <span className="font-semibold text-ink">Created by:</span> {project.createdBy?.name || "Unknown"}
        </p>
        <p>
          <span className="font-semibold text-ink">Manager:</span> {project.manager?.name || "Not assigned"}
        </p>
        <p>
          <span className="font-semibold text-ink">Members:</span> {project.members?.length || 0}
        </p>
      </div>
    </article>
  );
}

export default ProjectCard;
