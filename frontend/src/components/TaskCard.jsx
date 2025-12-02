import { format } from "date-fns";

export default function TaskCard({ task, onEdit, onDelete, onDragStart }) {
  const priorityLabel = task.priority?.toUpperCase() || "MEDIUM";

  const formattedDueDate = task.dueDate
    ? format(new Date(task.dueDate), "dd MMM yyyy, HH:mm")
    : "No due date";

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={() => onEdit(task)}
    >
      <div className="task-card-header">
        <h4>{task.title}</h4>
        <span
          className={`priority-badge priority-${task.priority}`}
          title={`Priority: ${priorityLabel}`}
        >
          {priorityLabel}
        </span>
      </div>
      {task.description && <p className="description">{task.description}</p>}
      <div className="task-card-footer">
        <span className="due-date">{formattedDueDate}</span>
        <button
          className="btn-link danger"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
