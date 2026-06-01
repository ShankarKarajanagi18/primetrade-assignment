/**
 * Seed script — populates the database with an admin user, a regular user,
 * and sample tasks for local development/testing.
 *
 * Usage:  node src/utils/seed.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const User     = require('../models/User');
const Task     = require('../models/Task');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/primetrade_db');
  console.log('Connected to MongoDB');

  // Clean existing data
  await Promise.all([User.deleteMany(), Task.deleteMany()]);
  console.log('Cleared existing data');

  // Create admin
  const admin = await User.create({
    name:     'Admin User',
    email:    'admin@primetrade.ai',
    password: 'Admin@123',
    role:     'admin',
  });

  // Create regular user
  const user = await User.create({
    name:     'Shankar Dev',
    email:    'shankar@example.com',
    password: 'User@123',
    role:     'user',
  });

  // Create sample tasks
  await Task.insertMany([
    { title: 'Design database schema', description: 'MongoDB models for Users and Tasks', status: 'completed', priority: 'high',   user: user._id },
    { title: 'Build auth API',         description: 'JWT register/login endpoints',        status: 'completed', priority: 'high',   user: user._id },
    { title: 'CRUD for Tasks',         description: 'Full REST CRUD with validation',       status: 'in-progress', priority: 'high', user: user._id },
    { title: 'Write Swagger docs',     description: 'Document all endpoints',               status: 'pending',   priority: 'medium', user: user._id },
    { title: 'Build frontend UI',      description: 'React app to interact with APIs',      status: 'pending',   priority: 'medium', user: user._id },
    { title: 'Deploy to production',   description: 'Docker + cloud deployment',            status: 'pending',   priority: 'low',    user: admin._id },
  ]);

  console.log('\n✅  Seed complete!');
  console.log('   Admin  →  admin@primetrade.ai  /  Admin@123');
  console.log('   User   →  shankar@example.com  /  User@123\n');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
