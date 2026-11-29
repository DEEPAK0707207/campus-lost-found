const mongoose = require('mongoose');

const CATEGORIES = ['Electronics', 'Books', 'ID Cards', 'Clothing', 'Keys', 'Bags', 'Other'];

const itemSchema = new mongoose.Schema({
  type: { type: String, enum: ['lost', 'found'], required: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, enum: CATEGORIES, required: true },
  description: { type: String, required: true, trim: true, maxlength: 500 },
  location: { type: String, required: true, trim: true, maxlength: 80 },
  date: {
    type: Date, required: true,
    validate: { validator: (d) => d <= new Date(), message: 'Date cannot be in the future' }
  },
  // Optional image, stored as a small base64 data URL
  image: {
    type: String, default: '', maxlength: 1400000,
    match: [/^$|^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, 'Image must be PNG, JPEG or WebP']
  },
  status: { type: String, enum: ['open', 'claimed', 'returned'], default: 'open' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);
module.exports.CATEGORIES = CATEGORIES;
