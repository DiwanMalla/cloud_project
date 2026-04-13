"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Task, TaskStatus } from "@/lib/types";

const COLUMNS: {
  status: TaskStatus;
  label: string;
  ring: string;
  chip: string;
  dot: string;
}[] = [
  {
    status: "todo",
    label: "To Do",
    ring: "ring-violet-500/25 dark:ring-violet-400/20",
    chip: "bg-violet-500/15 text-violet-700 dark:bg-violet-500/20 dark:text-violet-200",
    dot: "bg-violet-500",
  },
  {
    status: "in_progress",
    label: "In Progress",
    ring: "ring-amber-500/30 dark:ring-amber-400/25",
    chip: "bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-100",
    dot: "bg-amber-500",
  },
  {
    status: "done",
    label: "Done",
    ring: "ring-emerald-500/25 dark:ring-emerald-400/20",
    chip: "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-100",
    dot: "bg-emerald-500",
  },
];

type Props = {
  initialTasks: Task[];
  loadError?: string | null;
};

export function TaskDashboard({ initialTasks, loadError = null }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Please enter a task title.");
      return;
    }

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed, status }),
    });

    const data = (await res.json()) as { error?: string };

    if (!res.ok) {
      setError(data.error ?? "Could not add task.");
      return;
    }

    setTitle("");
    setStatus("todo");
    startTransition(() => {
      router.refresh();
    });
  }

  function tasksFor(column: TaskStatus) {
    return tasks.filter((t) => t.status === column);
  }

  return (
    <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {loadError ? (
        <div
          className="mb-8 rounded-2xl border border-amber-200/90 bg-amber-50 px-5 py-4 text-sm text-amber-950 shadow-sm dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-100"
          role="alert"
        >
          <p className="font-semibold">Database not reachable</p>
          <p className="mt-1 text-amber-900/90 dark:text-amber-200/90">
            {loadError}. Start Postgres (<code className="rounded bg-black/5 px-1 py-0.5 font-mono text-xs dark:bg-white/10">docker compose up -d</code>), run{" "}
            <code className="rounded bg-black/5 px-1 py-0.5 font-mono text-xs dark:bg-white/10">npx prisma migrate dev</code>, then refresh.
          </p>
        </div>
      ) : null}

      <header className="mb-12 space-y-3">
        <p
          className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500 motion-safe:animate-fade-up dark:text-slate-400"
          style={{ animationDelay: "0ms" }}
        >
          Project management
        </p>
        <h1
          className="text-4xl font-semibold tracking-tight text-slate-900 motion-safe:animate-fade-up dark:text-white sm:text-5xl"
          style={{ animationDelay: "60ms" }}
        >
          <span className="text-gradient">Task</span>
          <span className="text-slate-900 dark:text-white"> board</span>
        </h1>
        <p
          className="max-w-xl text-base leading-relaxed text-slate-600 motion-safe:animate-fade-up dark:text-slate-400"
          style={{ animationDelay: "120ms" }}
        >
          Kanban columns backed by PostgreSQL. Server-rendered on every request so everyone sees the
          same state—deployed to AWS App Runner for your cloud stack.
        </p>
      </header>

      <section
        className="glass-panel mb-10 rounded-3xl p-6 motion-safe:animate-fade-up sm:p-8"
        style={{ animationDelay: "180ms" }}
      >
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-lg shadow-lg shadow-violet-500/25">
            ✦
          </span>
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              New task
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Title and column, then add in one click.</p>
          </div>
        </div>
        <form onSubmit={handleAdd} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Title
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ship analytics dashboard"
              className="w-full rounded-2xl border border-slate-200/90 bg-white/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none ring-0 transition-all duration-300 placeholder:text-slate-400 focus:border-violet-400/60 focus:bg-white focus:shadow-[0_0_0_4px_rgba(139,92,246,0.15)] dark:border-slate-700/80 dark:bg-slate-950/50 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-violet-500/50 dark:focus:bg-slate-950 dark:focus:shadow-[0_0_0_4px_rgba(139,92,246,0.2)]"
            />
          </div>
          <div className="sm:w-48">
            <label
              htmlFor="task-status"
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Status
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full cursor-pointer rounded-2xl border border-slate-200/90 bg-white/80 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition-all duration-300 focus:border-violet-400/60 focus:shadow-[0_0_0_4px_rgba(139,92,246,0.15)] dark:border-slate-700/80 dark:bg-slate-950/50 dark:text-white dark:focus:border-violet-500/50 dark:focus:shadow-[0_0_0_4px_rgba(139,92,246,0.2)]"
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="group relative inline-flex h-[46px] shrink-0 items-center justify-center overflow-hidden rounded-2xl px-8 text-sm font-semibold text-white shadow-lg shadow-violet-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/35 disabled:pointer-events-none disabled:opacity-50 motion-safe:active:scale-[0.98]"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-600 transition-transform duration-500 group-hover:scale-105" />
            <span
              className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-safe:group-hover:animate-shimmer"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)",
                backgroundSize: "200% 100%",
              }}
            />
            <span className="relative z-10 flex items-center gap-2">
              {isPending ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Adding…
                </>
              ) : (
                <>Add task</>
              )}
            </span>
          </button>
        </form>
        {error ? (
          <p
            className="mt-4 rounded-xl border border-red-200/80 bg-red-50/90 px-4 py-3 text-sm text-red-700 motion-safe:animate-fade-in dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            role="alert"
          >
            {error}
          </p>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {COLUMNS.map((col, colIndex) => (
          <div
            key={col.status}
            className={`glass-panel flex flex-col rounded-3xl p-5 ring-2 ring-transparent motion-safe:animate-fade-up ${col.ring} sm:p-6`}
            style={{ animationDelay: `${240 + colIndex * 90}ms` }}
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className={`h-2 w-2 rounded-full ${col.dot} motion-safe:animate-pulse-soft`} />
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{col.label}</h3>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${col.chip} transition-transform duration-300 motion-safe:hover:scale-105`}
              >
                {tasksFor(col.status).length}
              </span>
            </div>
            <ul className="flex min-h-[200px] flex-1 flex-col gap-3">
              {tasksFor(col.status).map((task, i) => (
                <li
                  key={task.id}
                  className="group rounded-2xl border border-slate-200/60 bg-white/70 px-4 py-3.5 text-sm text-slate-800 shadow-sm backdrop-blur-sm transition-all duration-300 motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-violet-300/40 motion-safe:hover:shadow-lg motion-safe:hover:shadow-violet-500/10 dark:border-slate-700/60 dark:bg-slate-950/40 dark:text-slate-100 dark:motion-safe:hover:border-violet-500/30"
                  style={{
                    animationDelay: `${i * 40}ms`,
                  }}
                >
                  <p className="font-medium leading-snug transition-colors group-hover:text-violet-700 dark:group-hover:text-violet-300">
                    {task.title}
                  </p>
                  <p className="mt-2 font-mono text-[11px] tracking-wide text-slate-400 dark:text-slate-500">
                    {new Date(task.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
              {tasksFor(col.status).length === 0 ? (
                <li className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/60 py-12 text-center text-xs text-slate-400 motion-safe:animate-fade-in dark:border-slate-600/50 dark:text-slate-500">
                  <span className="mb-2 text-2xl opacity-40 motion-safe:animate-float">◇</span>
                  Drop tasks here
                </li>
              ) : null}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
