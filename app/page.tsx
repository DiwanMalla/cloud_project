import { TaskDashboard } from "@/components/TaskDashboard";
import { getTasks } from "@/lib/tasks";

export const dynamic = "force-dynamic";

export default async function Home() {
  let tasks: Awaited<ReturnType<typeof getTasks>> = [];
  let loadError: string | null = null;
  try {
    tasks = await getTasks();
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Could not load tasks from the database.";
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden">
      {/* Ambient mesh — subtle motion (disabled via prefers-reduced-motion in globals) */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[#f8f7fc] dark:bg-[#030306]"
        aria-hidden
      />
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
        <div
          className="absolute -left-[20%] -top-[10%] h-[min(560px,90vw)] w-[min(560px,90vw)] rounded-full bg-violet-500/25 blur-[100px] motion-safe:animate-aurora dark:bg-violet-600/20"
          style={{ animationDelay: "0s" }}
        />
        <div
          className="absolute -right-[15%] top-[15%] h-[min(480px,80vw)] w-[min(480px,80vw)] rounded-full bg-fuchsia-500/20 blur-[90px] motion-safe:animate-aurora dark:bg-fuchsia-500/15"
          style={{ animationDelay: "-8s" }}
        />
        <div
          className="absolute bottom-[-10%] left-[25%] h-[min(440px,75vw)] w-[min(440px,75vw)] rounded-full bg-cyan-400/20 blur-[95px] motion-safe:animate-aurora dark:bg-cyan-500/15"
          style={{ animationDelay: "-14s" }}
        />
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.2]"
          style={{
            backgroundImage: `linear-gradient(rgba(99,102,241,0.06) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99,102,241,0.06) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
      </div>

      <TaskDashboard initialTasks={tasks} loadError={loadError} />
    </main>
  );
}
