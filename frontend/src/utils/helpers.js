export const formatDate = (value) =>
  new Date(value).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export const groupTasksByStatus = (tasks) => ({
  todo: tasks.filter((task) => task.status === "todo"),
  "in-progress": tasks.filter((task) => task.status === "in-progress"),
  done: tasks.filter((task) => task.status === "done"),
});

export const getErrorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || fallback;
