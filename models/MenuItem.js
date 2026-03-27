const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    category:    { type: String, required: true, enum: ['Coffee', 'Food', 'Pastries', 'Drinks', 'Specials'], trim: true },
    description: { type: String, default: '', trim: true },
    price:       { type: Number, required: true, min: 0 },
    available:   { type: Boolean, default: true },
    featured:    { type: Boolean, default: false },
    sortOrder:   { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);
