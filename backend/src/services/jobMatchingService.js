const prisma = require('../config/db');
const { getIo } = require('../socket/socketServer');

const findWorkersAndNotify = async (job) => {
  try {
    // Find all users who are workers, available, and have the required skill
    const workers = await prisma.user.findMany({
      where: {
        role: 'WORKER',
        isAvailable: true,
        skills: {
          has: job.requiredSkill
        }
      }
    });

    if (workers.length === 0) {
      console.log(`No available workers found for job ${job.id} with skill ${job.requiredSkill}`);
      return;
    }

    const io = getIo();

    // Broadcast the job to matching workers
    workers.forEach(worker => {
      // Emit socket event to the worker's room
      io.to(`worker_${worker.id}`).emit('new_job_available', {
        jobId: job.id,
        title: job.title,
        description: job.description,
        price: job.price,
        location: job.location
      });
      console.log(`Notified worker ${worker.id} about job ${job.id}`);
      
      // Push Notification integration will be wrapped around here
    });

  } catch (error) {
    console.error('Job Matching Error:', error);
  }
};

module.exports = { findWorkersAndNotify };
