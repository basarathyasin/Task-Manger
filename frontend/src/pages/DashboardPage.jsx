import { useEffect, useState } from "react";
import { FolderKanban, ListTodo, MessageSquare, Users } from "lucide-react";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/helpers";

function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError("");

      try {
        const [projectsResponse, tasksResponse] = await Promise.all([
          api.get("/projects"),
          api.get("/tasks"),
        ]);

        setProjects(projectsResponse.data);
        setTasks(tasksResponse.data);
      } catch (fetchError) {
        setError(getErrorMessage(fetchError, "Unable to load dashboard"));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    {
      label: "Projects",
      value: projects.length,
      icon: FolderKanban,
    },
    {
      label: "Tasks",
      value: tasks.length,
      icon: ListTodo,
    },
    {
      label: "Comments",
      value: tasks.reduce((sum, task) => sum + (task.comments?.length || 0), 0),
      icon: MessageSquare,
    },
    {
      label: `${user.role === "admin" ? "Managers" : "Collaborators"}`,
      value:
        user.role === "admin"
          ? projects.filter((project) => project.manager).length
          : new Set(tasks.map((task) => task.assignedTo?._id).filter(Boolean)).size,
      icon: Users,
    },
  ];

  return (
    <AppShell
      title="Dashboard"
      subtitle="A role-aware overview of your projects, assignments, and execution progress."
    >
      {loading ? <LoadingSpinner label="Loading dashboard..." /> : null}
      {error ? (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}
      {!loading && !error ? (
        <div className="space-y-8">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <article key={stat.label} className="glass-panel rounded-3xl p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-600">{stat.label}</p>
                  <stat.icon className="text-brand-600" size={18} />
                </div>
                <p className="mt-4 font-display text-4xl font-bold text-ink">{stat.value}</p>
              </article>
            ))}
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <article className="glass-panel rounded-3xl p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">Role focus</h2>
              <p className="mt-3 text-sm text-slate-600">
                {user.role === "admin" &&
                  "Create projects, keep team membership organized, and assign managers where work needs leadership."}
                {user.role === "manager" &&
                  "Plan execution in your assigned projects, create tasks, and send clear work to the right members."}
                {user.role === "member" &&
                  "Stay focused on your assigned tasks, move work through the board, and keep context flowing with comments."}
              </p>
            </article>
            <article className="glass-panel rounded-3xl p-6">
              <h2 className="font-display text-2xl font-semibold text-ink">Recent tasks</h2>
              {tasks.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">No tasks yet for your role.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {tasks.slice(0, 4).map((task) => (
                    <div key={task._id} className="rounded-2xl border border-slate-100 bg-white px-4 py-3">
                      <p className="font-semibold text-ink">{task.title}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {task.project?.name} • {task.status.replace("-", " ")}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>

          {projects.length === 0 ? (
            <EmptyState
              title="No workspace data yet"
              description="Create your first project or register more users to start flowing work across the board."
            />
          ) : null}
        </div>
      ) : null}
    </AppShell>
  );
}

export default DashboardPage;
