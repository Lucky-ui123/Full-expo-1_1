const prisma = require('../utils/prismaClient');

const createUser = async (data) => {
  return prisma.user.create({ data });
};

const getUserById = async (id) => {
  return prisma.user.findUnique({
    where: { id },
    include: {
      jobs: true,
      ratingsGiven: true,
      ratingsRecvd: true
    }
  });
};

const updateUserProfile = async (id, data) => {
  if (!id) throw new Error('User ID is required for profile update');
  
  try {
    return await prisma.user.update({
      where: { id },
      data
    });
  } catch (err) {
    if (err.code === 'P2025') {
       console.error(`Attempted to update non-existent user profile with ID: ${id}`);
       throw new Error(`User with ID ${id} not found.`);
    }
    throw err;
  }
};

module.exports = { createUser, getUserById, updateUserProfile };
