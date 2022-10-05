import { useState } from "react";
import { STATUS_LABELS, type Status, type Task } from "./api";
import { TaskForm } from "./components/TaskForm";
import { TaskItem } from "./components/TaskItem";
import { useTasks } from "./useTasks";

const FILTERS: (Status | undefined)[] = [undefined, "todo", "in_progress", "done"];

export const App = () => {
  const [filter, setFilter] = useState<Status | undefined>();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const { tasks, stats, isLoading, error, reload } = useTasks(filter, search);
  const total = stats.todo + stats.in_progress + stats.done;

  return (
    <main className="container">
      <header>
        <h1>Task Tracker</h1>
        <p className="muted">
          {stats.done} of {total} done
        </p>
      </header>

      <TaskForm key={editing?.id ?? "new"} task={editing} onSaved={reload} onDone={() => setEditing(null)} />

      <div className="toolbar">
        <nav className="filters">
          {FILTERS.map((value) => (
            <button
              key={value ?? "all"}
              className={filter === value ? "active" : undefined}
              onClick={() => setFilter(value)}
            >
              {value ? STATUS_LABELS[value] : "All"} <span>{value ? stats[value] : total}</span>
            </button>
          ))}
        </nav>
        <input
          className="search"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <p className="error">{error}</p>}
      {isLoading && <p className="muted">Loading…</p>}
      {!isLoading && tasks.length === 0 && !error && <p className="muted empty">Nothing here yet.</p>}

      <ul className="tasks">
        {tasks.map((task) => (
          <TaskItem key={task.id} task={task} onChanged={reload} onEdit={() => setEditing(task)} />
        ))}
      </ul>
    </main>
  );
};
