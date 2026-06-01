const { validationResult } = require('express-validator');
const Task = require('../models/Task');

// ── POST /tasks ───────────────────────────────────────────────────────────────
const createTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const task = await Task.create({ ...req.body, user: req.user._id });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task },
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /tasks ────────────────────────────────────────────────────────────────
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 10 } = req.query;

    // Build filter — admins see all tasks, regular users only their own
    const filter = {};
    if (req.user.role !== 'admin') filter.user = req.user._id;
    if (status)   filter.status   = status;
    if (priority) filter.priority = priority;

    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip     = (pageNum - 1) * limitNum;

    const [total, tasks] = await Promise.all([
      Task.countDocuments(filter),
      Task.find(filter)
        .populate('user', 'name email')
        .sort('-createdAt')
        .skip(skip)
        .limit(limitNum),
    ]);

    res.json({
      success: true,
      data: {
        tasks,
        pagination: {
          total,
          page:  pageNum,
          limit: limitNum,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /tasks/:id ────────────────────────────────────────────────────────────
const getTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.user = req.user._id;

    const task = await Task.findOne(filter).populate('user', 'name email');
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.json({ success: true, data: { task } });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /tasks/:id ──────────────────────────────────────────────────────────
const updateTask = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: errors.array() });
    }

    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.user = req.user._id;

    const task = await Task.findOneAndUpdate(filter, req.body, {
      new:            true,
      runValidators:  true,
    }).populate('user', 'name email');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.json({ success: true, message: 'Task updated successfully', data: { task } });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /tasks/:id ─────────────────────────────────────────────────────────
const deleteTask = async (req, res, next) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.user = req.user._id;

    const task = await Task.findOneAndDelete(filter);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, getTasks, getTask, updateTask, deleteTask };
