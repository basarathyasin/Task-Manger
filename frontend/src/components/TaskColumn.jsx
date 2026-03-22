import { Droppable, Draggable } from "@hello-pangea/dnd";
import TaskCard from "./TaskCard";

const columnStyles = {
  todo: "bg-slate-50 border-slate-200",
  "in-progress": "bg-sky-50 border-sky-100",
  done: "bg-emerald-50 border-emerald-100",
};

function TaskColumn({ columnId, title, tasks }) {
  return (
    <div className={`rounded-[1.75rem] border p-4 ${columnStyles[columnId]}`}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-slate-600">
          {tasks.length}
        </span>
      </div>
      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`min-h-[220px] space-y-3 rounded-2xl p-2 transition ${
              snapshot.isDraggingOver ? "bg-white/80" : ""
            }`}
          >
            {tasks.map((task, index) => (
              <Draggable key={task._id} draggableId={task._id} index={index}>
                {(dragProvided) => (
                  <div
                    ref={dragProvided.innerRef}
                    {...dragProvided.draggableProps}
                    {...dragProvided.dragHandleProps}
                  >
                    <TaskCard task={task} index={index} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}

export default TaskColumn;
