/**
 * Seed script — creates a manager and a few employees for testing.
 * Run: node src/config/seed.js
 */
const path = require('path');

// Load .env manually BEFORE anything else runs.
// We do this with raw fs so dotenvx/other wrappers can't interfere.
const fs = require('fs');
const envPath = path.resolve(__dirname, '../../.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    // only set if not already set by the environment
    if (!process.env[key]) process.env[key] = val;
  }
}

const mongoose = require('mongoose');
const User = require('../models/User');

const seedData = [
  {
    name: 'Rajesh Kumar',
    email: 'manager@company.com',
    password: 'manager123',
    role: 'manager',
    department: 'HR',
  },
  {
    name: 'Priya Sharma',
    email: 'priya@company.com',
    password: 'employee123',
    role: 'employee',
    department: 'Engineering',
    leaveBalance: 20,
  },
  {
    name: 'Arjun Mehta',
    email: 'arjun@company.com',
    password: 'employee123',
    role: 'employee',
    department: 'Design',
    leaveBalance: 20,
  },
  {
    name: 'Sneha Patel',
    email: 'sneha@company.com',
    password: 'employee123',
    role: 'employee',
    department: 'Marketing',
    leaveBalance: 20,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');

    for (const u of seedData) {
      await User.create(u);
      console.log(`Created user: ${u.email}`);
    }

    console.log('\nSeed complete. Test credentials:');
    console.log('  Manager : manager@company.com / manager123');
    console.log('  Employee: priya@company.com   / employee123');

    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
