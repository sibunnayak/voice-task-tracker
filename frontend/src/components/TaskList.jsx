import { format } from "date-fns";

export default function TaskList({ tasks, onEdit, onDelete }) {
  return (
    <table className="task-list">
      <thead>
        <tr>
          <th>Title</th>
          <th>Status</th>
          <th>Priority</th>
          <th>Due Date</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {tasks.length === 0 && (
          <tr>
            <td colSpan={5} style={{ textAlign: "center" }}>
              No tasks found.
            </td>
          </tr>
        )}
        {tasks.map((task) => (
          <tr key={task.id}>
            <td onClick={() => onEdit(task)} className="clickable">
              {task.title}
            </td>
            <td>{renderStatus(task.status)}</td>
            <td>{task.priority.toUpperCase()}</td>
            <td>
              {task.dueDate
                ? format(new Date(task.dueDate), "dd MMM yyyy, HH:mm")
                : "—"}
            </td>
            <td>
              <button
                className="btn-link danger"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task.id);
                }}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function renderStatus(status) {
  switch (status) {
    case "todo":
      return "To Do";
    case "in_progress":
      return "In Progress";
    case "done":
      return "Done";
    default:
      return status;
  }
}
