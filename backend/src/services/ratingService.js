const prisma = require('../utils/prismaClient');

const createRating = async (userId, data) => {
  const { jobId, workerId, score, review } = data;

  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error('Job not found');
  if (job.userId !== userId) throw new Error('Unauthorized to rate this job');
  if (job.status !== 'COMPLETED') throw new Error('Job must be COMPLETED before assigning a rating');
  const application = await prisma.jobApplication.findUnique({
    where: { jobId_workerId: { jobId, workerId } }
  });
  
  if (!application || (application.status !== 'COMPLETED' && application.status !== 'STARTED')) {
    throw new Error('Worker was not assigned to or did not complete this job');
  }

  // Use an interactive transaction to safely create the rating and update the average
  return prisma.$transaction(async (tx) => {
    // 1. Create the unique rating
    const newRating = await tx.rating.create({
      data: {
        jobId,
        workerId,
        userId,
        score,
        review
      }
    });

    // 2. Fetch all ratings to determine the new true average
    const aggregates = await tx.rating.aggregate({
      where: { workerId },
      _avg: { score: true },
      _count: { score: true }
    });

    const averageScore = aggregates._avg.score || 0;
    const totalCount = aggregates._count.score || 0;

    // 3. Atomically update the User (Worker)
    await tx.user.update({
      where: { id: workerId },
      data: {
        rating: averageScore,
        totalRatings: totalCount
      }
    });

    return newRating;
  });
};

module.exports = { createRating };
