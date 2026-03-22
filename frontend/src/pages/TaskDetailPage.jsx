import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";
import AppShell from "../components/AppShell";
import LoadingSpinner from "../components/LoadingSpinner";
import RoleBadge from "../components/RoleBadge";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatDate, getErrorMessage } from "../utils/helpers";

function TaskDetailPage() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canComment = useMemo(
    () => user.role === "member" && task?.assignedTo?._id === user._id,
    [task, user],
  );

  const fetchTask = async () => {
    setLoading(true);

    try {
      const [tasksResponse, commentsResponse] = await Promise.all([
        api.get("/tasks"),
        api.get(`/tasks/${taskId}/comments`),
      ]);

      const matchingTask = tasksResponse.data.find((entry) => entry._id === taskId);

      if (!matchingTask) {
        toast.error("Task not found in your accessible scope");
        navigate("/tasks");
        return;
      }

      setTask(matchingTask);
      setComments(commentsResponse.data);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to load task details"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTask();
  }, [taskId]);

  const handleAddComment = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      const { data } = await api.post("/comments", { text: commentText, taskId });
      setComments((current) => [data, ...current]);
      setCommentText("");
      toast.success("Comment added");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to add comment"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Task Detail"
      subtitle="Review assignment context, current status, and discussion on the task."
      actions={
        <Link
          to="/tasks"
          className="rounded-2xl border border-brand-200 bg-white px-4 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-50"
        >
          Back to board
        </Link>
      }
    >
      {loading ? <LoadingSpinner label="Loading task detail..." /> : null}
      {!loading && task ? (
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="space-y-6">
            <article className="glass-panel rounded-[2rem] p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-ink">{task.title}</h2>
                  <p className="mt-3 text-sm text-slate-600">{task.description}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <RoleBadge role={task.assignedTo?.role || "member"} />
                  <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand-700">
                    {task.status.replace("-", " ")}
                  </span>
                </div>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Project</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{task.project?.name || "Unknown"}</p>
                </div>
                <div className="rounded-2xl bg-white px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Assigned to</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{task.assignedTo?.name || "Unassigned"}</p>
                </div>
                <div className="rounded-2xl bg-white px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Created by</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{task.createdBy?.name || "Unknown"}</p>
                </div>
                <div className="rounded-2xl bg-white px-4 py-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Comments</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{comments.length}</p>
                </div>
              </div>
            </article>
          </section>

          <section className="space-y-6">
            <article className="glass-panel rounded-[2rem] p-6">
              <h3 className="font-display text-2xl font-semibold text-ink">Discussion</h3>
              {canComment ? (
                <form className="mt-4 space-y-3" onSubmit={handleAddComment}>
                  <textarea
                    className="min-h-28 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-400"
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    placeholder="Share progress, blockers, or context..."
                    required
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? "Posting..." : "Add comment"}
                  </button>
                </form>
              ) : (
                <p className="mt-4 text-sm text-slate-600">
                  Comments are available to the member assigned to this task.
                </p>
              )}

              <div className="mt-6 space-y-3">
                {comments.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-6 text-sm text-slate-600">
                    No comments yet.
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment._id} className="rounded-2xl bg-white px-4 py-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-ink">{comment.user?.name || "Unknown user"}</p>
                          <p className="mt-1 text-sm text-slate-600">{comment.text}</p>
                        </div>
                        <span className="text-xs text-slate-500">{formatDate(comment.createdAt)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </article>
          </section>
        </div>
      ) : null}
    </AppShell>
  );
}

export default TaskDetailPage;
