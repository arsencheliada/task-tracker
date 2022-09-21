import { useState, type FormEvent } from "react";
import { ApiValidationError, api, type Priority, type Task, type ValidationErrors } from "../api";

type Props = { task: Task | null; onSaved: () => void; onDone: () => void };

export const TaskForm = ({ task, onSaved, onDone }: Props) => {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(task?.due_date ?? "");
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    const data = { title, description, priority, due_date: dueDate || null };
    try {
      if (task) await api.update(task.id, data);
      else await api.create(data);
      setErrors({});
      setTitle("");
      setDescription("");
      setDueDate("");
      setPriority("medium");
      onSaved();
      onDone();
    } catch (e) {
      if (e instanceof ApiValidationError) setErrors(e.errors);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <div className="row">
        <input placeholder="What needs to be done?" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      <textarea
        placeholder="Description (optional)"
        rows={2}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      {Object.entries(errors).map(([field, messages]) => (
        <p key={field} className="error">
          {field}: {messages?.join(" ")}
        </p>
      ))}
      <div className="row end">
        {task && (
          <button type="button" className="ghost" onClick={onDone}>
            Cancel
          </button>
        )}
        <button className="primary" disabled={isSaving}>
          {task ? "Save changes" : "Add task"}
        </button>
      </div>
    </form>
  );
};
