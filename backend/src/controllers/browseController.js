const prisma = require('../utils/prismaClient');
const AppError = require('../utils/AppError');

exports.getWorkers = async (req, res, next) => {
  try {
    const { search, skill, city, rating, experience, availability, sort } = req.query;

    const where = { role: 'WORKER' };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    if (skill) {
      where.skills = { has: skill };
    }

    if (city) {
      where.city = { equals: city, mode: 'insensitive' };
    }

    if (rating) {
      where.rating = { gte: parseFloat(rating) };
    }

    if (availability) {
      where.isAvailable = availability === 'true';
    }

    let orderBy = { createdAt: 'desc' };
    
    if (sort === 'rating') {
      orderBy = { rating: 'desc' };
    } else if (sort === 'active') {
      orderBy = { updatedAt: 'desc' };
    } else if (sort === 'jobs') {
      orderBy = { applications: { _count: 'desc' } };
    }

    const workers = await prisma.user.findMany({
      where,
      orderBy,
      include: {
        _count: {
          select: { applications: { where: { status: 'COMPLETED' } } }
        }
      }
    });

    res.status(200).json({ status: 'success', results: workers.length, data: { workers } });
  } catch (err) {
    next(err);
  }
};

exports.getHotels = async (req, res, next) => {
  try {
    const { search, city, rating, eventType, availability, sort } = req.query;

    const where = { role: 'CUSTOMER' };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (city) {
      where.city = { equals: city, mode: 'insensitive' };
    }

    if (rating) {
      where.rating = { gte: parseFloat(rating) };
    }

    if (eventType) {
      where.jobs = {
        some: {
          OR: [
            { title: { contains: eventType, mode: 'insensitive' } },
            { description: { contains: eventType, mode: 'insensitive' } }
          ]
        }
      };
    }

    if (availability === 'true') {
      where.jobs = {
        some: { status: 'OPEN' }
      };
    }

    let orderBy = { createdAt: 'desc' };
    if (sort === 'rating') {
      orderBy = { rating: 'desc' };
    } else if (sort === 'active') {
      orderBy = { updatedAt: 'desc' };
    } else if (sort === 'jobs') {
      orderBy = { jobs: { _count: 'desc' } };
    }

    const hotels = await prisma.user.findMany({
      where,
      orderBy,
      include: {
        _count: {
          select: { jobs: { where: { status: 'OPEN' } } }
        }
      }
    });

    res.status(200).json({ status: 'success', results: hotels.length, data: { hotels } });
  } catch (err) {
    next(err);
  }
};

exports.getHotelDetails = async (req, res, next) => {
  try {
    const hotel = await prisma.user.findFirst({
      where: { id: req.params.id, role: 'CUSTOMER' },
      include: {
        jobs: {
          where: { status: 'OPEN' },
          orderBy: { createdAt: 'desc' }
        },
        _count: {
          select: { jobs: true }
        }
      }
    });

    if (!hotel) return next(new AppError('Hotel not found', 404));

    res.status(200).json({ status: 'success', data: { hotel } });
  } catch (err) {
    next(err);
  }
};
