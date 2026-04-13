const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.task.count();
  if (count > 0) {
    return;
  }

  await prisma.task.createMany({
    data: [
      {
        title: "Review project requirements",
        status: "todo",
      },
      {
        title: "Set up development environment",
        status: "in_progress",
      },
      {
        title: "Ship MVP dashboard",
        status: "done",
      },
    ],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
