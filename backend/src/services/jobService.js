const prisma = require('../utils/prismaClient');
const messageService = require('./messageService');
const notificationService = require('./notificationService');

const createJob = async (data) => {
  return prisma.job.create({ 
    data: {
      ...data,
      maxWorkers: data.maxWorkers || 1
    } 
  });
};

const getUserJobs = async (userId) => {
  return prisma.job.findMany({ 
    where: { userId },
    include: { 
      applications: { 
        include: { worker: true } 
      },
      chats: true 
    },
    orderBy: { createdAt: 'desc' }
  });
};

const getWorkerJobs = async (workerId) => {
  // A worker's jobs are those where their application status is ACCEPTED, STARTED, or COMPLETED
  const applications = await prisma.jobApplication.findMany({
    where: {
      workerId,
      status: { in: ['ACCEPTED', 'STARTED', 'COMPLETED'] }
    },
    include: {
      job: {
        include: { 
          user: { select: { name: true, phone: true } },
          payment: true,
          ratings: {
            where: { workerId }
          },
          chats: {
            where: {
              OR: [
                { type: 'GROUP' },
                { type: 'INDIVIDUAL', workerId: workerId }
              ]
            }
          }
        }
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  return applications.map(app => {
    const groupChat = app.job.chats?.find(c => c.type === 'GROUP');
    const individualChat = app.job.chats?.find(c => c.type === 'INDIVIDUAL');
    const payment = app.job.payment;
    const rating = app.job.ratings?.[0] || null;

    const secondsWorked = app.startTime && app.endTime 
      ? Math.floor((new Date(app.endTime) - new Date(app.startTime)) / 1000)
      : 0;

    return {
      ...app.job,
      applicationStatus: app.status,
      startTime: app.startTime,
      endTime: app.endTime,
      secondsWorked,
      groupChatId: groupChat?.id,
      individualChatId: individualChat?.id,
      paymentStatus: payment?.status || 'PENDING',
      ratingScore: rating?.score || null,
      ratingReview: rating?.review || null
    };
  });
};

const getWorkerApplications = async (workerId) => {
  return prisma.jobApplication.findMany({
    where: { workerId },
    include: { 
      job: { 
        include: { user: { select: { name: true } } } 
      } 
    },
    orderBy: { createdAt: 'desc' }
  });
};

const getJobById = async (jobId) => {
  return prisma.job.findUnique({
    where: { id: jobId },
    include: { 
      user: { select: { id: true, name: true, phone: true } },
      applications: { include: { worker: true } },
      chats: true,
      payment: true,
      ratings: true
    }
  });
};

const cancelJob = async (jobId, userId) => {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error('Job not found');
  if (job.userId !== userId) throw new Error('Unauthorized to cancel this job');
  if (job.status === 'COMPLETED' || job.status === 'CANCELLED') throw new Error('Job cannot be cancelled in its current state');

  return prisma.job.update({
    where: { id: jobId },
    data: { status: 'CANCELLED' }
  });
};

const getOpenJobs = async (workerId) => {
  if (!workerId) {
    return prisma.job.findMany({
      where: { status: 'OPEN' },
      include: { user: { select: { name: true, phone: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  // Find all OPEN jobs that the current worker HAS NOT applied for
  return prisma.job.findMany({
    where: { 
      status: 'OPEN',
      applications: {
        none: { workerId }
      }
    },
    include: { user: { select: { name: true, phone: true } } },
    orderBy: { createdAt: 'desc' }
  });
};

const applyToJob = async (jobId, workerId) => {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error('Job not found');
  if (job.status !== 'OPEN') throw new Error('Job is no longer open');

  const application = await prisma.jobApplication.create({
    data: { jobId, workerId, status: 'PENDING' }
  });

  // Notify Customer
  await notificationService.createNotification({
    recipientId: job.userId,
    title: 'New Application',
    message: `A worker has applied for your job: ${job.title}`,
    type: 'JOB_APPLIED',
    relatedId: jobId
  });

  return application;
};

const getJobApplications = async (jobId, userId) => {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error('Job not found');
  if (job.userId !== userId) throw new Error('Unauthorized');
  
  return prisma.jobApplication.findMany({
    where: { jobId },
    include: { worker: true }
  });
};

const acceptWorker = async (jobId, workerId, userId) => {
  const job = await prisma.job.findUnique({ 
    where: { id: jobId },
    include: { applications: true }
  });
  
  if (!job) throw new Error('Job not found');
  if (job.userId !== userId) throw new Error('Unauthorized');
  
  // Check hiring limit
  if (job.currentWorkers >= job.maxWorkers) {
    throw new Error('Hiring limit reached for this job');
  }

  // Update Application and Job record in a transaction
  await prisma.$transaction([
    prisma.jobApplication.upsert({
      where: { jobId_workerId: { jobId, workerId } },
      create: { jobId, workerId, status: 'ACCEPTED' },
      update: { status: 'ACCEPTED' }
    }),
    prisma.job.update({
      where: { id: jobId },
      data: { 
        currentWorkers: { increment: 1 },
        // If we reached the limit, we could mark the job as CLOSED or handle it via UI
        status: job.currentWorkers + 1 >= job.maxWorkers ? 'ASSIGNED' : 'OPEN'
      }
    })
  ]);

  // Create Individual Chat
  try {
    await messageService.createChat(jobId, userId, workerId, 'INDIVIDUAL');
  } catch (err) {
    console.error('Failed to create individual chat:', err);
  }

  // Create/Update Group Chat
  try {
    await messageService.createChat(jobId, userId, null, 'GROUP');
  } catch (err) {
    console.error('Failed to ensure group chat:', err);
  }

  // Notify Worker
  await notificationService.createNotification({
    recipientId: workerId,
    title: 'Hired!',
    message: `Congratulations! You have been hired for: ${job.title}`,
    type: 'HIRED',
    relatedId: jobId
  });

  return { status: 'success', message: 'Worker accepted and team communication ready' };
};

const rejectWorker = async (jobId, workerId, userId) => {
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error('Job not found');
  if (job.userId !== userId) throw new Error('Unauthorized');
  
  return prisma.jobApplication.update({
    where: { jobId_workerId: { jobId, workerId } },
    data: { status: 'REJECTED' }
  });
};

const startJob = async (jobId, workerId) => {
  const application = await prisma.jobApplication.findUnique({
    where: { jobId_workerId: { jobId, workerId } },
    include: { job: true }
  });

  if (!application) throw new Error('Application not found');
  if (application.status !== 'ACCEPTED') throw new Error('You must be hired before starting');

  const updatedApplication = await prisma.jobApplication.update({
    where: { jobId_workerId: { jobId, workerId } },
    data: { 
      status: 'STARTED',
      startTime: new Date()
    }
  });

  // Also update parent job status if it's the first worker starting
  await prisma.job.update({
    where: { id: jobId },
    data: { status: 'IN_PROGRESS' }
  });

  // Notify Customer
  await notificationService.createNotification({
    recipientId: application.job.userId,
    title: 'Staff Onsite',
    message: `A worker has started working on: ${application.job.title}`,
    type: 'STATUS_CHANGE',
    relatedId: jobId
  });

  return updatedApplication;
};

const completeJob = async (jobId, workerId) => {
  const application = await prisma.jobApplication.findUnique({
    where: { jobId_workerId: { jobId, workerId } },
    include: { job: true }
  });

  if (!application) throw new Error('Application not found');
  if (application.status !== 'STARTED') throw new Error('Job is not in progress for you');

  const endTime = new Date();
  const startTime = new Date(application.startTime);
  const diffHours = (endTime - startTime) / (1000 * 60 * 60);

  // Mark the application as COMPLETED
  const updatedApplication = await prisma.jobApplication.update({
    where: { jobId_workerId: { jobId, workerId } },
    data: { 
      status: 'COMPLETED',
      endTime,
      actualHours: parseFloat(diffHours.toFixed(2))
    }
  });

  // Also mark the parent job as COMPLETED so customer sees it immediately
  await prisma.job.update({
    where: { id: jobId },
    data: { status: 'COMPLETED' }
  });

  // Notify Customer
  await notificationService.createNotification({
    recipientId: application.job.userId,
    title: 'Job Completed ✅',
    message: `A worker has completed their shift: ${application.job.title}. Please review and rate.`,
    type: 'STATUS_CHANGE',
    relatedId: jobId
  });

  return updatedApplication;
};

const confirmCompletion = async (jobId, userId) => {
  // Overall job completion confirmed by customer
  const job = await prisma.job.findUnique({ where: { id: jobId } });
  if (!job) throw new Error('Job not found');
  if (job.userId !== userId) throw new Error('Unauthorized');

  return prisma.job.update({
    where: { id: jobId },
    data: { status: 'COMPLETED' }
  });
};

module.exports = { 
  createJob, 
  getUserJobs, 
  getWorkerJobs,
  getWorkerApplications,
  getJobById,
  cancelJob, 
  getOpenJobs, 
  applyToJob,
  getJobApplications,
  acceptWorker,
  rejectWorker,
  startJob,
  completeJob,
  confirmCompletion
};
