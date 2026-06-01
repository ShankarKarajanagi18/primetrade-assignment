const User = require('../models/User');
const Task = require('../models/Task');

// ── GET /admin/users ──────────────────────────────────────────────────────────
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip     = (pageNum - 1) * limitNum;

    const [total, users] = await Promise.all([
      User.countDocuments(),
      User.find().sort('-createdAt').skip(skip).limit(limitNum),
    ]);

    res.json({
      success: true,
      data: {
        users,
        pagination: { total, page: pageNum, limit: limitNum, pages: Math.ceil(total / limitNum) },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /admin/users/:id/role ───────────────────────────────────────────────
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be "user" or "admin".' });
    }

    // Prevent admin from demoting themselves
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot change your own role.' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, message: 'User role updated', data: { user } });
  } catch (err) {
    next(err);
  }
};

// ── PATCH /admin/users/:id/status ─────────────────────────────────────────────
const toggleUserStatus = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate yourself.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

// ── GET /admin/stats ──────────────────────────────────────────────────────────
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus, tasksByPriority, recentUsers] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: '$status',   count: { $sum: 1 } } }]),
      Task.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
      User.find().sort('-createdAt').limit(5).select('name email role createdAt'),
    ]);

    res.json({
      success: true,
      data: { totalUsers, totalTasks, tasksByStatus, tasksByPriority, recentUsers },
    });
  } catch (err) {
    next(err);
  }
};

// ── DELETE /admin/users/:id ───────────────────────────────────────────────────
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete yourself.' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    // Also delete all tasks owned by the user
    await Task.deleteMany({ user: req.params.id });

    res.json({ success: true, message: 'User and all associated tasks deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getUsers, updateUserRole, toggleUserStatus, getDashboardStats, deleteUser };
