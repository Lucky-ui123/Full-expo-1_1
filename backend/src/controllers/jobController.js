const jobService = require('../services/jobService');
const AppError = require('../utils/AppError');

exports.createJob = async (req, res, next) => {
  try {
    const jobData = { ...req.body, userId: req.user.id, status: 'OPEN' };
    const job = await jobService.createJob(jobData);
    res.status(201).json({ status: 'success', data: { job } });
  } catch (err) {
    next(err);
  }
};

exports.getJob = async (req, res, next) => {
  try {
    const job = await jobService.getJobById(req.params.id);
    if (!job) return next(new AppError('Job not found', 404));
    res.status(200).json({ status: 'success', data: { job } });
  } catch (err) {
    next(err);
  }
};

exports.getUserJobs = async (req, res, next) => {
  try {
    const jobs = await jobService.getUserJobs(req.user.id);
    res.status(200).json({ status: 'success', data: { jobs } });
  } catch (err) {
    next(err);
  }
};

exports.getWorkerJobs = async (req, res, next) => {
  try {
    const jobs = await jobService.getWorkerJobs(req.user.id);
    res.status(200).json({ status: 'success', data: { jobs } });
  } catch (err) {
    next(err);
  }
};

exports.getWorkerApplications = async (req, res, next) => {
  try {
    const applications = await jobService.getWorkerApplications(req.user.id);
    res.status(200).json({ status: 'success', data: { applications } });
  } catch (err) {
    next(err);
  }
};

exports.cancelJob = async (req, res, next) => {
  try {
    const job = await jobService.cancelJob(req.params.id, req.user.id);
    res.status(200).json({ status: 'success', data: { job } });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};

exports.getOpenJobs = async (req, res, next) => {
  try {
    const jobs = await jobService.getOpenJobs(req.user.id);
    res.status(200).json({ status: 'success', results: jobs.length, data: { jobs } });
  } catch (err) {
    next(err);
  }
};

exports.applyToJob = async (req, res, next) => {
  try {
    const application = await jobService.applyToJob(req.params.id, req.user.id);
    res.status(201).json({ status: 'success', data: { application } });
  } catch (err) {
    if (err.code === 'P2002') return next(new AppError('You have already applied to this job', 400));
    next(new AppError(err.message, 400));
  }
};

exports.getJobApplications = async (req, res, next) => {
  try {
    const applications = await jobService.getJobApplications(req.params.id, req.user.id);
    res.status(200).json({ status: 'success', data: { applications } });
  } catch (err) {
      next(new AppError(err.message, 400));
  }
};

exports.acceptWorker = async (req, res, next) => {
  try {
    const { workerId } = req.body;
    await jobService.acceptWorker(req.params.id, workerId, req.user.id);
    res.status(200).json({ status: 'success', message: 'Worker accepted and job assigned' });
  } catch (err) {
      next(new AppError(err.message, 400));
  }
};

exports.rejectWorker = async (req, res, next) => {
  try {
    const { workerId } = req.body;
    await jobService.rejectWorker(req.params.id, workerId, req.user.id);
    res.status(200).json({ status: 'success', message: 'Worker rejected' });
  } catch (err) {
      next(new AppError(err.message, 400));
  }
};

exports.startJob = async (req, res, next) => {
  try {
    const job = await jobService.startJob(req.params.id, req.user.id);
    res.status(200).json({ status: 'success', data: { job } });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};

exports.completeJob = async (req, res, next) => {
  try {
    const job = await jobService.completeJob(req.params.id, req.user.id);
    res.status(200).json({ status: 'success', data: { job }, message: 'Job marked as completed. Waiting for user confirmation.' });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};

exports.confirmCompletion = async (req, res, next) => {
  try {
    const job = await jobService.confirmCompletion(req.params.id, req.user.id);
    res.status(200).json({ status: 'success', data: { job }, message: 'Job completion confirmed by user' });
  } catch (err) {
    next(new AppError(err.message, 400));
  }
};
