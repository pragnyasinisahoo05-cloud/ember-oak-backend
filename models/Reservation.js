const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    firstName:  { type: String, required: true, trim: true },
    lastName:   { type: String, required: true, trim: true },
    email:      { type: String, required: true, lowercase: true, trim: true },
    phone:      { type: String, default: '' },
    date:       { type: String, required: true },   // "YYYY-MM-DD"
    time:       { type: String, required: true },   // "08:00 AM"
    guests:     { type: String, required: true },
    tablePreference: { type: String, default: 'No preference' },
    notes:      { type: String, default: '' },
    status:     { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Reservation', reservationSchema);
