import { prisma } from "../src/lib/prisma";
import { processPendingJobs } from "../src/lib/jobs";

processPendingJobs()
  .then(async (result) => {
    console.log(JSON.stringify(result, null, 2));
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
