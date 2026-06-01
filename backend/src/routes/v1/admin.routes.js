const router = require('express').Router();
const { getUsers, updateUserRole, toggleUserStatus, getDashboardStats, deleteUser } =
  require('../../controllers/admin.controller');
const { protect, authorize } = require('../../middleware/auth');

// All admin routes: must be authenticated AND have role = 'admin'
router.use(protect, authorize('admin'));

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     summary: Dashboard stats (admin only)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Aggregate stats — user count, task counts by status/priority
 *       403: { description: Forbidden }
 */
router.get('/stats', getDashboardStats);

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: List all users (admin only)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: Paginated user list }
 *       403: { description: Forbidden }
 */
router.get('/users', getUsers);

/**
 * @swagger
 * /admin/users/{id}/role:
 *   patch:
 *     summary: Update a user's role (admin only)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role: { type: string, enum: [user, admin] }
 *     responses:
 *       200: { description: Role updated }
 *       400: { description: Invalid role }
 *       404: { description: User not found }
 */
router.patch('/users/:id/role', updateUserRole);

/**
 * @swagger
 * /admin/users/{id}/status:
 *   patch:
 *     summary: Toggle user active/inactive (admin only)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Status toggled }
 *       404: { description: User not found }
 */
router.patch('/users/:id/status', toggleUserStatus);

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Permanently delete a user and their tasks (admin only)
 *     tags: [Admin]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: User deleted }
 *       404: { description: User not found }
 */
router.delete('/users/:id', deleteUser);

module.exports = router;
