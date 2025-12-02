import TaskCard from './TaskCard';

const COLUMNS = [
  { key: 'todo', label: 'To Do' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export default function TaskBoard({ tasks, onEdit, onDelete, onStatusChange }) {
  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task.id);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('taskId');
    if (!id) return;
    onStatusChange(id, status);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="board">
      {COLUMNS.map((column) => (
        <div
          key={column.key}
          className="board-column"
          onDrop={(e) => handleDrop(e, column.key)}
          onDragOver={handleDragOver}
        >
          <div className="board-column-header">
            <h3>{column.label}</h3>
            <span className="count">
              {tasks.filter((t) => t.status === column.key).length}
            </span>
          </div>
          <div className="board-column-body">
            {tasks
              .filter((t) => t.status === column.key)
              .map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onDragStart={handleDragStart}
                />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
