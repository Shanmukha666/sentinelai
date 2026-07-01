import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@sentinel.ai" },
    update: {},
    create: {
      email: "demo@sentinel.ai",
      name: "Sentinel Demo User",
      productivityMode: "focus",
      preferences: {
        create: {
          workStyle: "deep_work",
          learningStyle: "structured",
          preferredLocations: ["library", "cafe"],
          preferredWorkEnv: ["quiet", "dim_light"],
          favoriteStudyTimes: ["09:00", "19:00"],
        },
      },
    },
    include: { preferences: true },
  });

  const project = await prisma.project.create({
    data: {
      userId: user.id,
      title: "Sentinel AI Launch",
      description: "Launch the assistant that predicts failures before they happen.",
      status: "active",
    },
  });

  const goal = await prisma.goal.create({
    data: {
      userId: user.id,
      projectId: project.id,
      title: "Ship hackathon demo",
      description: "Create a polished demo that shows risk prediction, rescue plans, and scheduling.",
      status: "active",
    },
  });

  await prisma.task.createMany({
    data: [
      {
        userId: user.id,
        projectId: project.id,
        goalId: goal.id,
        title: "Implement Chief of Staff orchestration",
        status: "active",
        priority: "high",
        estimatedMinutes: 180,
        riskScore: 18,
      },
      {
        userId: user.id,
        projectId: project.id,
        goalId: goal.id,
        title: "Wire executive dashboard",
        status: "active",
        priority: "high",
        estimatedMinutes: 240,
        riskScore: 12,
      },
      {
        userId: user.id,
        projectId: project.id,
        goalId: goal.id,
        title: "Add agent memory and context engine",
        status: "blocked",
        priority: "critical",
        estimatedMinutes: 210,
        riskScore: 42,
      },
    ],
  });

  console.log({ userId: user.id, projectId: project.id, goalId: goal.id });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
