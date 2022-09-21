import { STATUS_LABELS, api, type Status, type Task } from "../api";

type Props = { task: Task; onChanged: () => void; onEdit: () => void };

export const TaskItem = ({ task, onChanged, onEdit }: Props) => {
  const setStatus = async (status: Status) => {
    await api.update(task.id, { status });
    onChanged();
  };

  const remove = async () => {
    await api.remove(task.id);
    onChanged();
  };

  const isDone = task.status === "done";

  return (
    <li className={`task ${isDone ? "done" : ""}`}>
      <input
        type="checkbox"
        aria-label="Mark complete"
        checked={isDone}
        onChange={() => setStatus(isDone ? "todo" : "done")}
      />
      <div className="body">
        <div className="title">
          {task.title}
          <span className={`badge ${task.priority}`}>{task.priority}</span>
          {task.is_overdue && <span className="badge overdue">overdue</span>}
        </div>
        {task.description && <p className="muted">{task.description}</p>}
        <p className="meta">
          Created {new Date(task.created_at).toLocaleDateString()}
          {task.due_date && ` · due ${new Date(task.due_date).toLocaleDateString()}`}
        </p>
      </div>
      <select value={task.status} onChange={(e) => setStatus(e.target.value as Status)}>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <button className="ghost" onClick={onEdit}>
        Edit
      </button>
      <button className="ghost danger" onClick={remove}>
        Delete
      </button>
    </li>
  );
};
