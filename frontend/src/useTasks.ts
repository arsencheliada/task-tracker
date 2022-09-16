import { useCallback, useEffect, useState } from "react";
import { api, type Stats, type Status, type Task } from "./api";

const EMPTY_STATS: Stats = { todo: 0, in_progress: 0, done: 0 };
const SEARCH_DEBOUNCE_MS = 300;

export const useTasks = (status: Status | undefined, search: string) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const [list, counts] = await Promise.all([api.list({ status, search }), api.stats()]);
      setTasks(list);
      setStats(counts);
      setError(null);
    } catch {
      setError("Could not load tasks. Is the backend running?");
    } finally {
      setIsLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    const timer = setTimeout(reload, search ? SEARCH_DEBOUNCE_MS : 0);
    return () => clearTimeout(timer);
  }, [reload, search]);

  return { tasks, stats, isLoading, error, reload };
};
