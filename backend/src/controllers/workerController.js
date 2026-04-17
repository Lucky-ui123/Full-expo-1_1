const workerService = require('../services/workerService');
const AppError = require('../utils/AppError');

exports.createWorker = async (req, res, next) => {
  try {
    const worker = await workerService.createWorker(req.body);
    res.status(201).json({ status: 'success', data: { worker } });
  } catch (err) {
    if (err.code === 'P2002') return next(new AppError('Phone number already exists', 400));
    next(err);
  }
};

exports.getWorker = async (req, res, next) => {
  try {
    const worker = await workerService.getWorkerProfile(req.params.id);
    if (!worker) return next(new AppError('No worker found with that ID', 404));
    
    res.status(200).json({ status: 'success', data: { worker } });
  } catch (err) {
    next(err);
  }
};

exports.updateWorker = async (req, res, next) => {
  try {
    if (req.user.role === 'WORKER' && req.user.id !== req.params.id) {
       return next(new AppError('Not authorized to update this profile.', 403));
    }
    const worker = await workerService.updateWorker(req.params.id, req.body);
    res.status(200).json({ status: 'success', data: { worker } });
  } catch (err) {
    next(err);
  }
};

exports.updateAvailability = async (req, res, next) => {
  try {
    if (req.user.role === 'WORKER' && req.user.id !== req.params.id) {
       return next(new AppError('Not authorized to update this profile.', 403));
    }
    const worker = await workerService.updateWorkerAvailability(req.params.id, req.body.isAvailable);
    res.status(200).json({ status: 'success', data: { worker } });
  } catch (err) {
    next(err);
  }
};

exports.updateSkills = async (req, res, next) => {
  try {
    if (req.user.role === 'WORKER' && req.user.id !== req.params.id) {
       return next(new AppError('Not authorized to update this profile.', 403));
    }
    const worker = await workerService.updateWorkerSkills(req.params.id, req.body.skills);
    res.status(200).json({ status: 'success', data: { worker } });
  } catch (err) {
    next(err);
  }
};

exports.getAllWorkers = async (req, res, next) => {
  try {
    const { skill, isAvailable } = req.query;
    const workers = await workerService.searchWorkers({ 
      skill, 
      isAvailable: isAvailable === 'true' ? true : (isAvailable === 'false' ? false : undefined) 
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
