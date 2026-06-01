const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Primetrade.ai — Backend Intern API',
      version: '1.0.0',
      description:
        'Scalable REST API with JWT Authentication, Role-Based Access Control (user/admin), and full Task CRUD. Built with Node.js + Express + MongoDB.',
      contact: {
        name: 'Shankar',
        email: 'your.email@example.com',
      },
    },
    servers: [
      { url: 'http://localhost:5000/api/v1', description: 'Local Development' },
    ],
    tags: [
      { name: 'Auth', description: 'Registration, login, current-user endpoints' },
      { name: 'Tasks', description: 'CRUD for the Task entity (user-scoped)' },
      { name: 'Admin', description: 'Admin-only user management and stats' },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste the token returned by /auth/login or /auth/register',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id:       { type: 'string', example: '664abc123def456' },
            name:      { type: 'string', example: 'Shankar Dev' },
            email:     { type: 'string', example: 'shankar@example.com' },
            role:      { type: 'string', enum: ['user', 'admin'], example: 'user' },
            isActive:  { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Task: {
          type: 'object',
          properties: {
            _id:         { type: 'string' },
            title:       { type: 'string', example: 'Finish assignment' },
            description: { type: 'string', example: 'Complete the Primetrade backend task' },
            status:      { type: 'string', enum: ['pending', 'in-progress', 'completed'], example: 'pending' },
            priority:    { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
            dueDate:     { type: 'string', format: 'date-time' },
            user:        { type: 'string', description: 'Owner user ID' },
            createdAt:   { type: 'string', format: 'date-time' },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data:    { type: 'object' },
          },
        },
        ValidationError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            errors:  { type: 'array', items: { type: 'object' } },
          },
        },
      },
    },
  },
  apis: ['./src/routes/v1/*.js'],
};

module.exports = swaggerJsdoc(options);
