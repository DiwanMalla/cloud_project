import { prisma } from "@/lib/db";
import type { Task, TaskStatus } from "@/lib/types";

export async function getTasks(): Promise<Task[]> {
  const rows = await prisma.task.findMany({
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    status: row.status as TaskStatus,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function createTask(
  title: string,
  status: TaskStatus
): Promise<Task> {
  const row = await prisma.task.create({
    data: { title: title.trim(), status },
  });
  return {
    id: row.id,
    title: row.title,
    status: row.status as TaskStatus,
    createdAt: row.createdAt.toISOString(),
  };
}
