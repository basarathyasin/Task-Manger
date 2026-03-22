import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import ProjectCard from "../components/ProjectCard";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/helpers";

function ProjectListPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    memberIds: [],
  });
  const [selectedManagers, setSelectedManagers] = useState({});

  const managers = useMemo(() => users.filter((entry) => entry.role === "manager"), [users]);
  const members = useMemo(() => users.filter((entry) => entry.role === "member"), [users]);

  const fetchData = async () => {
    setLoading(true);

    try {
      const requests = [api.get("/projects")];
      if (user.role === "admin") {
        requests.push(api.get("/users"));
      }

      const [projectsResponse, usersResponse] = await Promise.all(requests);
      setProjects(projectsResponse.data);
      setUsers(usersResponse?.data || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to load projects"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleMembersChange = (event) => {
    const selected = Array.from(event.target.selectedOptions, (option) => option.value);
    setForm((current) => ({ ...current, memberIds: selected }));
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      await api.post("/projects", form);
      toast.success("Project created");
      setForm({ name: "", description: "", memberIds: [] });
      await fetchData();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to create project"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignManager = async (projectId) => {
    const managerId = selectedManagers[projectId];

    if (!managerId) {
      toast.error("Select a manager first");
      return;
    }

    try {
      await api.put(`/projects/${projectId}/assign-manager`, { managerId });
      toast.success("Manager assigned");
      await fetchData();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to assign manager"));
    }
  };

  return (
    <AppShell
      title="Projects"
      subtitle="Projects stay visible based on role. Admins can create them, managers see assigned ones, and members see the workspaces they belong to."
    >
      {loading ? <LoadingSpinner label="Loading projects..." /> : null}
      {!loading && user.role === "admin" ? (
        <section className="glass-panel mb-8 rounded-[2rem] p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">Create project</h2>
          <form className="mt-5 grid gap-4 lg:grid-cols-2" onSubmit={handleCreateProject}>
            <input
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
              name="name"
              placeholder="Project name"
              value={form.name}
              onChange={handleInputChange}
              required
            />
            <textarea
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400 lg:col-span-2"
              name="description"
              placeholder="Project description"
              value={form.description}
              onChange={handleInputChange}
              rows={4}
              required
            />
            <label className="lg:col-span-2">
              <span className="mb-2 block text-sm font-semibold text-ink">Select members</span>
              <select
                multiple
                className="min-h-40 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
                value={form.memberIds}
                onChange={handleMembersChange}
              >
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.name} ({member.email})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70 lg:col-span-2"
            >
              {submitting ? "Creating..." : "Create project"}
            </button>
          </form>
        </section>
      ) : null}

      {!loading && projects.length === 0 ? (
        <EmptyState
          title="No projects available"
          description="Admins can create a project first. Once users are assigned, managers and members will see only the relevant workspaces."
        />
      ) : null}

      {!loading && projects.length > 0 ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {projects.map((project) => (
            <div key={project._id} className="space-y-4">
              <ProjectCard project={project} />
              {user.role === "admin" ? (
                <div className="glass-panel rounded-3xl p-5">
                  <p className="text-sm font-semibold text-ink">Assign manager</p>
                  <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                    <select
                      className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
                      value={selectedManagers[project._id] || ""}
                      onChange={(event) =>
                        setSelectedManagers((current) => ({
                          ...current,
                          [project._id]: event.target.value,
                        }))
                      }
                    >
                      <option value="">Select manager</option>
                      {managers.map((manager) => (
                        <option key={manager._id} value={manager._id}>
                          {manager.name} ({manager.email})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAssignManager(project._id)}
                      className="rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                      Assign
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </AppShell>
  );
}

export default ProjectListPage;
