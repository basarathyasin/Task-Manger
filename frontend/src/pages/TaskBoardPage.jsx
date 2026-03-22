import { useEffect, useMemo, useState } from "react";
import { DragDropContext } from "@hello-pangea/dnd";
import toast from "react-hot-toast";
import AppShell from "../components/AppShell";
import EmptyState from "../components/EmptyState";
import LoadingSpinner from "../components/LoadingSpinner";
import TaskColumn from "../components/TaskColumn";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { TASK_STATUSES } from "../utils/constants";
import { getErrorMessage, groupTasksByStatus } from "../utils/helpers";

function TaskBoardPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingTask, setSubmittingTask] = useState(false);
  const [assigningTaskId, setAssigningTaskId] = useState("");
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    projectId: "",
  });
  const [selectedMembers, setSelectedMembers] = useState({});

  const groupedTasks = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  const fetchBoardData = async () => {
    setLoading(true);

    try {
      const [tasksResponse, projectsResponse] = await Promise.all([api.get("/tasks"), api.get("/projects")]);
      setTasks(tasksResponse.data);
      setProjects(projectsResponse.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to load task board"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoardData();
  }, []);

  const handleTaskInput = (event) => {
    setTaskForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setSubmittingTask(true);

    try {
      await api.post("/tasks", taskForm);
      toast.success("Task created");
      setTaskForm({ title: "", description: "", projectId: "" });
      await fetchBoardData();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to create task"));
    } finally {
      setSubmittingTask(false);
    }
  };

  const handleAssignTask = async (taskId) => {
    const memberId = selectedMembers[taskId];

    if (!memberId) {
      toast.error("Choose a member first");
      return;
    }

    setAssigningTaskId(taskId);

    try {
      await api.put(`/tasks/${taskId}/assign`, { memberId });
      toast.success("Task assigned");
      await fetchBoardData();
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to assign task"));
    } finally {
      setAssigningTaskId("");
    }
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination || destination.droppableId === source.droppableId) {
      return;
    }

    if (user.role !== "member") {
      toast.error("Only members can move task status");
      return;
    }

    const originalTasks = [...tasks];
    const updated = tasks.map((task) =>
      task._id === draggableId ? { ...task, status: destination.droppableId } : task,
    );
    setTasks(updated);

    try {
      await api.patch(`/tasks/${draggableId}/status`, { status: destination.droppableId });
      toast.success("Task status updated");
    } catch (error) {
      setTasks(originalTasks);
      toast.error(getErrorMessage(error, "Unable to update status"));
    }
  };

  const getProjectMembers = (projectId) => {
    const project = projects.find((entry) => entry._id === projectId);
    return project?.members || [];
  };

  return (
    <AppShell
      title="Task Board"
      subtitle="Kanban-style execution board showing only the work relevant to your role."
    >
      {loading ? <LoadingSpinner label="Loading task board..." /> : null}

      {!loading && user.role === "manager" ? (
        <section className="glass-panel mb-8 rounded-[2rem] p-6">
          <h2 className="font-display text-2xl font-semibold text-ink">Create task</h2>
          <form className="mt-5 grid gap-4 lg:grid-cols-2" onSubmit={handleCreateTask}>
            <input
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
              name="title"
              placeholder="Task title"
              value={taskForm.title}
              onChange={handleTaskInput}
              required
            />
            <select
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
              name="projectId"
              value={taskForm.projectId}
              onChange={handleTaskInput}
              required
            >
              <option value="">Select assigned project</option>
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
            <textarea
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400 lg:col-span-2"
              name="description"
              placeholder="Task description"
              rows={4}
              value={taskForm.description}
              onChange={handleTaskInput}
              required
            />
            <button
              type="submit"
              disabled={submittingTask}
              className="rounded-2xl bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70 lg:col-span-2"
            >
              {submittingTask ? "Creating..." : "Create task"}
            </button>
          </form>
        </section>
      ) : null}

      {!loading && tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Managers can create tasks in their assigned projects. Members will see tasks once they are assigned."
        />
      ) : null}

      {!loading && tasks.length > 0 ? (
        <div className="space-y-8">
          {user.role === "manager" ? (
            <section className="grid gap-4">
              {tasks.map((task) => (
                <div key={task._id} className="glass-panel rounded-3xl p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="font-semibold text-ink">{task.title}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {task.project?.name} • {task.assignedTo?.name || "Unassigned"}
                      </p>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <select
                        className="min-w-64 rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
                        value={selectedMembers[task._id] || ""}
                        onChange={(event) =>
                          setSelectedMembers((current) => ({
                            ...current,
                            [task._id]: event.target.value,
                          }))
                        }
                      >
                        <option value="">Select member</option>
                        {getProjectMembers(task.project?._id).map((member) => (
                          <option key={member._id} value={member._id}>
                            {member.name} ({member.email})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAssignTask(task._id)}
                        disabled={assigningTaskId === task._id}
                        className="rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {assigningTaskId === task._id ? "Assigning..." : "Assign task"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </section>
          ) : null}

          <DragDropContext onDragEnd={handleDragEnd}>
            <section className="grid gap-6 xl:grid-cols-3">
              {TASK_STATUSES.map((column) => (
                <TaskColumn
                  key={column.id}
                  columnId={column.id}
                  title={column.label}
                  tasks={groupedTasks[column.id]}
                />
              ))}
            </section>
          </DragDropContext>
        </div>
      ) : null}
    </AppShell>
  );
}

export default TaskBoardPage;
