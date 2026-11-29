// Adds an admin account and 12 sample items. Safe to run more than once.
require('dotenv').config({ quiet: true });
const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Item = require('./models/Item');

const samples = [
  ['lost', 'Black Wallet', 'Bags', 'Leather wallet with a metro card inside', 'Library', 2],
  ['found', 'Blue Water Bottle', 'Other', 'Steel bottle with a sticker on the side', 'Cafeteria', 1],
  ['lost', 'Scientific Calculator', 'Electronics', 'Calculator with a name label on the back', 'Block A', 5],
  ['found', 'Student ID Card', 'ID Cards', 'ID card found near the entrance', 'Main Gate', 3],
  ['lost', 'DSA Textbook', 'Books', 'Algorithms book with handwritten notes', 'Block B', 8],
  ['found', 'Bunch of Keys', 'Keys', 'Three keys on a red keyring', 'Parking Area', 4],
  ['lost', 'Grey Hoodie', 'Clothing', 'Medium size grey hoodie', 'Sports Complex', 10],
  ['found', 'Wireless Earbuds', 'Electronics', 'White earbuds in a charging case', 'Library', 6],
  ['lost', 'Laptop Charger', 'Electronics', 'USB-C charger with black cable', 'Computer Lab', 7],
  ['found', 'Black Backpack', 'Bags', 'Backpack with two compartments', 'Auditorium', 9],
  ['lost', 'Spectacles', 'Other', 'Black frame glasses in a brown case', 'Hostel Block', 11],
  ['found', 'Notebook', 'Books', 'Spiral notebook with maths notes', 'Block A', 12]
];

async function seed() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error('Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env');
  }
  await mongoose.connect(MONGODB_URI);

  let admin = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (admin && admin.role !== 'admin') {
    throw new Error('ADMIN_EMAIL is already used by a normal account. Choose another email.');
  }
  if (!admin) {
    admin = await User.create({
      name: 'Portal Admin', email: ADMIN_EMAIL, role: 'admin',
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10)
    });
  }

  // Sample listings belong to a demo account whose password is random and unused
  const demo = await User.findOne({ email: 'demo@example.com' }) || await User.create({
    name: 'Sample Data', email: 'demo@example.com',
    passwordHash: await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10)
  });

  if (await Item.countDocuments({ owner: demo._id }) === 0) {
    await Item.insertMany(samples.map(([type, name, category, description, location, daysAgo]) => ({
      type, name, category, description, location, owner: demo._id,
      date: new Date(Date.now() - daysAgo * 86400000)
    })));
  }
  console.log('Seed complete');
}

seed()
  .catch((err) => { console.error(err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
