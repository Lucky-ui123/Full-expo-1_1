const prisma = require('../utils/prismaClient');

const createWorker = async (data) => {
  return prisma.user.create({ 
    data: { 
      ...data, 
      role: 'WORKER' 
    } 
  });
};

const getWorkerProfile = async (id) => {
  return prisma.user.findFirst({
    where: { 
      id
    },
    include: {
      ratingsRecvd: true,
      applications: true
    }
  });
};

const updateWorkerAvailability = async (id, isAvailable) => {
  return prisma.user.update({
    where: { id },
    data: { isAvailable }
  });
};

const updateWorker = async (id, data) => {
  return prisma.user.update({
    where: { id },
    data
  });
};

const updateWorkerSkills = async (id, skills) => {
  return prisma.user.update({
    where: { id },
    data: { skills }
  });
};

const searchWorkers = async (filters = {}) => {
  const { skill, isAvailable } = filters;
  const where = { role: 'WORKER' };
  
  if (skill) {
    where.skills = { has: skill };
  }
  
  if (isAvailable !== undefined) {
    where.isAvailable = isAvailable;
  }
  
  return prisma.user.findMany({ 
    where,
    orderBy: { rating: 'desc' }
  });
};

module.exports = { 
  createWorker, 
  getWorkerProfile, 
  updateWorker,
  updateWorkerAvailability, 
  updateWorkerSkills,
  searchWorkers
};
