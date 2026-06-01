const router = require('express').Router();
const { createTask, getTasks, getTask, updateTask, deleteTask } = require('../../controllers/task.controller');
const { protect } = require('../../middleware/auth');
const { createTaskValidator, updateTaskValidator } = require('../../validators/task.validator');

// All task routes require authentication
router.use(protect);

/**
 * @swagger
 * /tasks:
 *   get:
 *     summary: List tasks (user sees own; admin sees all)
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, in-progress, completed] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high] }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10, maximum: 50 }
 *     responses:
 *       200:
 *         description: Paginated task list
 *       401: { description: Not authenticated }
 */
router.get('/', getTasks);

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:       { type: string, example: "Build REST API" }
 *               description: { type: string, example: "With auth and CRUD" }
 *               status:      { type: string, enum: [pending, in-progress, completed] }
 *               priority:    { type: string, enum: [low, medium, high] }
 *               dueDate:     { type: string, format: date-time, example: "2025-07-01" }
 *     responses:
 *       201: { description: Task created }
 *       400: { description: Validation error }
 *       401: { description: Not authenticated }
 */
router.post('/', createTaskValidator, createTask);

/**
 * @swagger
 * /tasks/{id}:
 *   get:
 *     summary: Get a single task by ID
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task data }
 *       404: { description: Task not found }
 */
router.get('/:id', getTask);

/**
 * @swagger
 * /tasks/{id}:
 *   patch:
 *     summary: Update a task (owner or admin)
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:       { type: string }
 *               description: { type: string }
 *               status:      { type: string, enum: [pending, in-progress, completed] }
 *               priority:    { type: string, enum: [low, medium, high] }
 *               dueDate:     { type: string, format: date-time }
 *     responses:
 *       200: { description: Task updated }
 *       404: { description: Task not found }
 */
router.patch('/:id', updateTaskValidator, updateTask);

/**
 * @swagger
 * /tasks/{id}:
 *   delete:
 *     summary: Delete a task (owner or admin)
 *     tags: [Tasks]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Task deleted }
 *       404: { description: Task not found }
 */
router.delete('/:id', deleteTask);

module.exports = router;
