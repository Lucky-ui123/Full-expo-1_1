const prisma = require('../utils/prismaClient');
const AppError = require('../utils/AppError');

exports.getStats = async (req, res, next) => {
  try {
    const totalWorkers = await prisma.user.count({ where: { role: 'WORKER' } });
    const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
    const totalJobs = await prisma.job.count();
    const activeJobs = await prisma.job.count({ 
      where: { 
        status: { in: ['ASSIGNED', 'IN_PROGRESS'] } 
      } 
    });

    // Special case for hotels: distinct locations or users with many jobs?
    // For now, let's count distinct users who have posted jobs as 'Hotels'
    const hotelsCount = await prisma.user.count({
      where: {
        role: 'CUSTOMER',
        jobs: { some: {} }
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        totalWorkers,
        totalCustomers,
        totalHotels: hotelsCount,
        totalBookings: totalJobs,
        activeJobs
      }
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllCustomers = async (req, res, next) => {
  try {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      include: {
        _count: {
          select: { jobs: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      results: customers.length,
      data: { customers }
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllWorkers = async (req, res, next) => {
  try {
    const workers = await prisma.user.findMany({
      where: { role: 'WORKER' },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      results: workers.length,
      data: { workers }
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllJobs = async (req, res, next) => {
  try {
    const jobs = await prisma.job.findMany({
      include: {
        user: { select: { name: true, phone: true } },
        applications: {
          where: { status: 'ACCEPTED' },
          include: { worker: { select: { name: true } } }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      results: jobs.length,
      data: { jobs }
    });
  } catch (err) {
    next(err);
  }
};

exports.getAllHotels = async (req, res, next) => {
  try {
    const hotels = await prisma.user.findMany({
      where: { 
        role: 'CUSTOMER',
        city: { not: null }
      },
      include: {
        _count: {
          select: { jobs: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({
      status: 'success',
      results: hotels.length,
      data: { hotels }
    });
  } catch (err) {
    next(err);
  }
};

exports.verifyUser = async (req, res, next) => {
  try {
    const { status, reason } = req.body;
    
    if (!status || !['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
      return next(new AppError('Invalid verification status provided', 400));
    }

    const updateData = {
      verificationStatus: status,
      isVerified: status === 'APPROVED'
    };

    if (status === 'APPROVED') {
      updateData.verifiedAt = new Date();
    } else {
      updateData.verifiedAt = null;
    }

    if (reason) {
      updateData.verificationReason = reason;
    } else if (status === 'APPROVED') {
      updateData.verificationReason = null;
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: updateData
    });

    res.status(200).json({
      status: 'success',
      data: { user }
    });
  } catch (err) {
    next(err);
  }
};
