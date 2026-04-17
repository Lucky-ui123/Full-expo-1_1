const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const jobs = await prisma.job.findMany();
  console.log('Total jobs:', jobs.length);
  const statusCounts = jobs.reduce((acc, job) => {
    acc[job.status] = (acc[job.status] || 0) + 1;
    return acc;
  }, {});
  console.log('Jobs by status:', statusCounts);
  
  const openJobs = jobs.filter(j => j.status === 'OPEN');
  console.log('Open jobs skills:', openJobs.map(j => j.requiredSkill));

  const assignedJobs = jobs.filter(j => j.status === 'ASSIGNED');
  console.log('Assigned jobs:', assignedJobs.map(j => ({ id: j.id, workerId: j.workerId })));

  const workers = await prisma.worker.findMany();
  console.log('Workers:', workers.map(w => ({ id: w.id, name: w.name, skills: w.skills })));
}

main().catch(console.error).finally(() => prisma.$disconnect());
